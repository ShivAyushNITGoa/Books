#!/usr/bin/env python3
"""Fail-closed identity/coverage and syntax checks for the pinned external snapshot.

Does NOT prove human understanding or execute production rendering. Mutation-tested separately.
"""
import ast
from collections import Counter
import hashlib
from html.parser import HTMLParser
import json
from pathlib import Path, PurePosixPath
import subprocess
import sys

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent / 'external/3d-video-studio'
MEDIA = {'.mp3','.mp4','.wav','.m4a','.aac','.ogg','.opus','.flac','.aiff','.aif','.wma','.webm','.mov','.mkv','.avi','.m4v','.jpg','.jpeg','.png','.webp','.gif','.bmp','.tif','.tiff','.svg','.ico','.avif','.heic'}


def verify(root, manifest, ledger):
    errors=[]
    entries=manifest.get('files',[])
    paths=[x['path'] for x in entries]
    if manifest.get('treeTruncated') is not False: errors.append('upstream tree completeness unverified')
    if len(set(paths))!=len(paths):errors.append('duplicate manifest path')
    if ledger.get('commit')!=manifest.get('commit'):errors.append('ledger commit mismatch')
    reviewed=ledger.get('files',[])
    rp=[x['path'] for x in reviewed]
    if len(set(rp))!=len(rp):errors.append('duplicate ledger path')
    expected={x['path'] for x in entries if x.get('status')=='fetched'}
    if set(rp)!=expected:errors.append('ledger/source set mismatch')
    actual={p.relative_to(root).as_posix() for p in root.rglob('*') if p.is_file() or p.is_symlink()}
    if actual!=expected:errors.append('workspace/source set mismatch')
    by={x['path']:x for x in entries}
    for x in entries:
        p=x['path']; pp=PurePosixPath(p)
        if pp.is_absolute() or '..' in pp.parts: errors.append('unsafe manifest path:'+p);continue
        f=root/p
        media=pp.suffix.lower() in MEDIA
        if x.get('status')=='fetched':
            if media:errors.append('media fetched:'+p)
            if not f.is_file() or f.is_symlink():errors.append('missing/not regular:'+p);continue
            b=f.read_bytes()
            if len(b)!=x['size']:errors.append('size mismatch:'+p)
            if hashlib.sha1(b'blob '+str(len(b)).encode()+b'\0'+b).hexdigest()!=x['sha']:errors.append('Git blob mismatch:'+p)
            if hashlib.sha256(b).hexdigest()!=x.get('sha256'):errors.append('SHA256 mismatch:'+p)
            try:b.decode('utf8')
            except UnicodeDecodeError:errors.append('non-UTF8 fetched file:'+p)
        elif media and x.get('status','').startswith('excluded'):
            if f.exists():errors.append('excluded media present:'+p)
        else:errors.append('unrecognized exclusion/status:'+p+':'+str(x.get('status')))
    for x in reviewed:
        p=x['path']
        if not isinstance(x.get('review'),str) or not x['review'].strip():errors.append('missing semantic note:'+p)
        if x.get('status')!='reviewed':errors.append('unreviewed ledger row:'+p)
        if x.get('sha256')!=by.get(p,{}).get('sha256'):errors.append('ledger hash mismatch:'+p)
    return {'passed':not errors,'upstreamBlobs':len(entries),'fetchedFiles':len(expected),'ledgerFiles':len(reviewed),'excludedMedia':len(entries)-len(expected),'errors':errors}


class HTML(HTMLParser):
    def __init__(self):super().__init__();self.scripts=[];self.kind=None;self.text=[]
    def handle_starttag(self,tag,attrs):
        if tag=='script':self.kind=dict(attrs).get('type','javascript');self.text=[]
    def handle_data(self,data):
        if self.kind:self.text.append(data)
    def handle_endtag(self,tag):
        if tag=='script' and self.kind:self.scripts.append((self.kind,''.join(self.text)));self.kind=None


def node_check(text):
    p=subprocess.run(['node','--check','--input-type=module'],input=text,text=True,capture_output=True)
    if p.returncode:raise ValueError(p.stderr)


def syntax(root,manifest):
    counts=Counter();errors=[]
    for x in manifest['files']:
        if x['status']!='fetched':continue
        p=x['path'];text=(root/p).read_text();ext=Path(p).suffix
        try:
            if ext in ['.js','.mjs']:node_check(text);counts['javascript']+=1
            elif ext=='.py':ast.parse(text,filename=p);counts['python']+=1
            elif ext=='.json':json.loads(text);counts['json']+=1
            elif ext=='.html':
                parser=HTML();parser.feed(text);parser.close()
                for kind,code in parser.scripts:
                    if kind=='importmap':json.loads(code);counts['importMaps']+=1
                    elif code.strip():node_check(code);counts['inlineScripts']+=1
                counts['html']+=1
            elif ext=='.sh':
                r=subprocess.run(['bash','-n',str(root/p)],capture_output=True,text=True)
                if r.returncode:raise ValueError(r.stderr)
                counts['shell']+=1
            else:counts['otherText']+=1
        except Exception as e:errors.append(p+': '+str(e))
    pkg=json.loads((root/'engine/package.json').read_text());lock=json.loads((root/'engine/package-lock.json').read_text())
    if pkg['dependencies']!=lock['packages']['']['dependencies']:errors.append('engine package/lock mismatch')
    return {'passed':not errors,'counts':dict(counts),'engineLockMatchesManifest':not any('package/lock' in e for e in errors),'errors':errors}


def main():
    manifest=json.loads((HERE/'source-manifest.json').read_text())
    ledger=json.loads((HERE/'file-coverage.json').read_text())
    result={'coverage':verify(ROOT,manifest,ledger),'syntax':syntax(ROOT,manifest)}
    (HERE/'verification.json').write_text(json.dumps(result,indent=2)+'\n')
    print(json.dumps(result,indent=2))
    return 0 if all(v['passed'] for v in result.values()) else 1

if __name__=='__main__':sys.exit(main())
