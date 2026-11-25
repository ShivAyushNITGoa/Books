"""Portable bundle policy, deterministic ZIP and offline integrity tests. No git init/network."""
import copy
import hashlib
import importlib.util
import json
import pathlib
import tempfile
import unittest
from unittest.mock import patch
import zipfile

ROOT = pathlib.Path(__file__).resolve().parents[1]


def module(name, file):
    spec = importlib.util.spec_from_file_location(name, ROOT / 'tools' / file)
    result = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(result)
    return result


B = module('package_agent_bundle', 'package-agent-bundle.py')
V = module('verify_agent_bundle', 'verify-bundle.py')


class AgentBundleTests(unittest.TestCase):
    def payload(self):
        names = {'AGENTS.md': b'Shared agent instructions\n',
                 'Animations/agent.json': b'{"requiredProvider":null}\n',
                 'Animations/docs/BUNDLE.md': b'Portable source workspace; not an installed app\n',
                 'Animations/docs/agent-bundle-starter.txt': b'Read the skill; ask about preview audio\n',
                 'Animations/tools/verify-bundle.py': b'# Verification fixture, not execution\n'}
        return {p: (b, '100644', 'git:' + 'a' * 40) for p, b in names.items()}

    def build_fixture(self, root, name='bundle.zip'):
        with patch.object(B, 'committed_payload', return_value=('a' * 40, self.payload())):
            return B.build(root / name)

    def extract_fixture(self, root):
        result = self.build_fixture(root)
        with zipfile.ZipFile(result['zip']) as archive:
            self.assertIsNone(archive.testzip())
            archive.extractall(root / 'extracted')
        return root / 'extracted' / B.PREFIX

    def test_explicit_toolkit_scope_not_entire_media_repo(self):
        for name in ('Animations/engine/canvas/adapter.js', 'Animations/sources/books/source.js', 'Animations/research/audit/progress.json', 'AGENTS.md', '.github/copilot-instructions.md'):
            self.assertTrue(B.selected(name))
        for name in ('Animation/private.mp4', 'downloads/secret.wav', 'external/code', '.git/config', 'CODE_REVIEW.md',
                     'Animations/bundles/Books-Animation-Agent-Portable.zip', 'Animations/bundles/result.validation.json'):
            self.assertFalse(B.selected(name))

    def test_fail_closed_paths_projects_dependencies_private_media_and_models(self):
        for name in ('../escape', '/root/file', 'Animations/a\\b', 'Animations//bad', 'Animations/./bad',
                     'Animations/.env', 'Animations/.env.local', 'Animations/.git/config',
                     'Animations/private.pem', 'Animations/node_modules/a.js', 'Animations/.cache/a',
                     'Animations/projects/private/film.js', 'Animations/output/final.mp4',
                     'Animations/recording.wav', 'Animations/model.onnx', 'Animations/archive.zip'):
            with self.assertRaises(ValueError, msg=name):
                B.check_name(name)
        B.check_name('Animations/assets/fixtures/sync-marker.wav')
        B.check_name('Animations/.gitignore')

    def test_deterministic_zip_and_manifest_identity(self):
        with tempfile.TemporaryDirectory() as temp:
            root = pathlib.Path(temp)
            a = self.build_fixture(root, 'a.zip')
            b = self.build_fixture(root, 'b.zip')
            self.assertEqual(a['sha256'], b['sha256'])
            self.assertEqual(a['sourceCommit'], 'a' * 40)
            with zipfile.ZipFile(a['zip']) as archive:
                names = archive.namelist()
                self.assertEqual(names, sorted(names))
                self.assertEqual(len(names), len(set(names)))
                self.assertTrue(all(p.startswith(B.PREFIX + '/') for p in names))
                manifest = json.loads(archive.read(B.PREFIX + '/BUNDLE_MANIFEST.json'))
                self.assertEqual(manifest['payloadFiles'] + 1, a['archiveFiles'])
                for entry in manifest['files']:
                    data = archive.read(B.PREFIX + '/' + entry['path'])
                    self.assertEqual(len(data), entry['bytes'])
                    self.assertEqual(hashlib.sha256(data).hexdigest(), entry['sha256'])
                self.assertFalse(manifest['manifestSelfHash'])

    def test_builder_never_overwrites_or_follows_existing_output(self):
        with tempfile.TemporaryDirectory() as temp:
            root = pathlib.Path(temp)
            self.build_fixture(root)
            before = (root / 'bundle.zip').read_bytes()
            with self.assertRaises(FileExistsError):
                self.build_fixture(root)
            self.assertEqual((root / 'bundle.zip').read_bytes(), before)
            (root / 'alias.zip').symlink_to(root / 'bundle.zip')
            with self.assertRaises(FileExistsError):
                self.build_fixture(root, 'alias.zip')

    def test_fresh_extraction_verifies_and_strict_rejects_extra_files(self):
        with tempfile.TemporaryDirectory() as temp:
            root = self.extract_fixture(pathlib.Path(temp))
            self.assertTrue(V.verify(root, strict=True)['passed'])
            (root / 'local.txt').write_text('new user file')
            self.assertTrue(V.verify(root)['passed'])
            with self.assertRaisesRegex(ValueError, 'Unexpected or missing'):
                V.verify(root, strict=True)

    def test_mutated_or_missing_payload_never_passes(self):
        for mutation in ('changed', 'missing'):
            with tempfile.TemporaryDirectory() as temp:
                root = self.extract_fixture(pathlib.Path(temp))
                target = root / 'AGENTS.md'
                if mutation == 'changed':
                    target.write_text('altered')
                else:
                    target.unlink()
                with self.assertRaises((ValueError, FileNotFoundError)):
                    V.verify(root)

    def test_traversal_duplicates_self_reference_and_symlinks_rejected(self):
        for mutation in ('traversal', 'duplicate', 'self', 'symlink'):
            with tempfile.TemporaryDirectory() as temp:
                root = self.extract_fixture(pathlib.Path(temp))
                file = root / 'BUNDLE_MANIFEST.json'
                manifest = json.loads(file.read_text())
                if mutation == 'traversal':
                    manifest['files'][0]['path'] = '../outside'
                elif mutation == 'duplicate':
                    manifest['files'].append(copy.deepcopy(manifest['files'][0]))
                elif mutation == 'self':
                    manifest['files'][0]['path'] = 'BUNDLE_MANIFEST.json'
                else:
                    target = root / manifest['files'][0]['path']
                    target.unlink()
                    target.symlink_to(file)
                file.write_text(json.dumps(manifest))
                with self.assertRaises(ValueError):
                    V.verify(root)

    def test_starter_guide_and_verifier_are_root_level_payload_copies(self):
        with tempfile.TemporaryDirectory() as temp:
            root = self.extract_fixture(pathlib.Path(temp))
            for target, source in [('START_HERE.md', 'Animations/docs/BUNDLE.md'),
                                   ('AGENT_STARTER.txt', 'Animations/docs/agent-bundle-starter.txt'),
                                   ('VERIFY_BUNDLE.py', 'Animations/tools/verify-bundle.py')]:
                self.assertEqual((root / target).read_bytes(), (root / source).read_bytes())


if __name__ == '__main__':
    unittest.main()
