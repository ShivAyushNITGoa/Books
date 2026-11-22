#!/usr/bin/env python3
"""Convert LaTeX math expressions to readable plain text.

Shared utility used by both gen_supplement_backgrounds.py (when drawing
text into PNG backgrounds) and add_searchable_text.py (for the invisible
searchable text layer). Converts common LaTeX math notation to readable
plain text so the rendered text and the searchable text match.

Examples:
  $f_s = 1\,\text{kHz}$      -> f_s = 1 kHz
  $T_i$                      -> T_i
  $\tau_{\text{tick}}$       -> tau_tick
  $C_{\text{isr}}$           -> C_isr
  $U < 1$                    -> U < 1
  $\sum w_i = 1$             -> sum w_i = 1
  $\lceil R_2/T_1 \rceil$    -> ceil(R_2/T_1)
  $60\%$                     -> 60%
  $R(D)$                     -> R(D)
  $\mathcal{E}$               -> E
"""
import re


def latex_to_plain(text):
    """Convert LaTeX math and formatting to readable plain text."""
    # Protect escaped dollar signs (\$) so they don't break math-block matching
    DOLLAR_PLACEHOLDER = '\x00DOLLAR\x00'
    text = text.replace(r'\$', DOLLAR_PLACEHOLDER)

    # Process $...$ math blocks — convert to readable text
    def math_replace(m):
        inner = m.group(1)
        return _convert_math(inner)

    text = re.sub(r'\$([^$]*)\$', math_replace, text)

    # Restore escaped dollar signs
    text = text.replace(DOLLAR_PLACEHOLDER, '$')

    # Handle remaining LaTeX formatting outside math
    # \text{...} -> ...
    text = re.sub(r'\\text\{([^}]*)\}', r'\1', text)
    # \textbf{...} -> ...
    text = re.sub(r'\\textbf\{([^}]*)\}', r'\1', text)
    # \emph{...} -> ...
    text = re.sub(r'\\emph\{([^}]*)\}', r'\1', text)

    # Handle common LaTeX commands outside math blocks
    # \% -> %
    text = text.replace(r'\%', '%')
    # \, (thin space) -> space
    text = text.replace(r'\,', ' ')
    # \; (medium space) -> space
    text = text.replace(r'\;', ' ')
    # \quad -> space
    text = text.replace(r'\quad', ' ')
    # \{ and \} (escaped braces) -> remove both
    text = text.replace(r'\{', '').replace(r'\}', '')
    # \$ -> $ (escaped dollar)
    text = text.replace(r'\$', '$')
    # \langle -> <  and \rangle -> >  (tuple delimiters)
    text = text.replace(r'\langle', '<').replace(r'\rangle', '>')
    # Strip spaces adjacent to angle brackets
    text = re.sub(r'<\s+', '<', text)
    text = re.sub(r'\s+>', '>', text)

    # Remove any remaining LaTeX commands (but keep their arguments if
    # they look like subscripts/superscripts handled above)
    text = re.sub(r'\\[a-zA-Z]+', '', text)

    # Remove braces
    text = text.replace('{', '').replace('}', '')

    # Clean up whitespace
    text = re.sub(r'\s+', ' ', text).strip()
    return text


def _convert_math(inner):
    """Convert the inner content of a $...$ math block to readable text."""
    s = inner

    # \text{...} and \mathrm{...} inside math -> plain text
    s = re.sub(r'\\text\{([^}]*)\}', r'\1', s)
    s = re.sub(r'\\mathrm\{([^}]*)\}', r'\1', s)

    # \$ (escaped dollar inside math) -> $
    s = s.replace(r'\$', '$')

    # \mathcal{X} -> X (capital letter)
    s = re.sub(r'\\mathcal\{([A-Z])\}', r'\1', s)
    # \mathbb{X} -> X
    s = re.sub(r'\\mathbb\{([A-Z])\}', r'\1', s)

    # \tau -> tau, \lambda -> lambda, \mu -> mu, \phi -> phi, \sigma -> sigma
    s = s.replace(r'\tau', 'tau').replace(r'\lambda', 'lambda')
    s = s.replace(r'\mu', 'mu').replace(r'\phi', 'phi')
    s = s.replace(r'\sigma', 'sigma').replace(r'\Delta', 'Delta')
    s = s.replace(r'\Omega', 'Omega').replace(r'\omega', 'omega')
    s = s.replace(r'\Phi', 'Phi').replace(r'\varphi', 'phi')
    # Remaining Greek letters
    s = s.replace(r'\alpha', 'alpha').replace(r'\beta', 'beta')
    s = s.replace(r'\gamma', 'gamma').replace(r'\delta', 'delta')
    s = s.replace(r'\epsilon', 'epsilon').replace(r'\varepsilon', 'epsilon')
    s = s.replace(r'\theta', 'theta').replace(r'\vartheta', 'theta')
    s = s.replace(r'\pi', 'pi').replace(r'\varpi', 'pi')
    s = s.replace(r'\rho', 'rho').replace(r'\varrho', 'rho')
    s = s.replace(r'\chi', 'chi').replace(r'\psi', 'psi')
    s = s.replace(r'\nu', 'nu').replace(r'\xi', 'xi')
    s = s.replace(r'\zeta', 'zeta').replace(r'\eta', 'eta')
    s = s.replace(r'\iota', 'iota').replace(r'\kappa', 'kappa')
    # Operators and accents
    s = s.replace(r'\circ', 'o').replace(r'\pm', '+/-').replace(r'\mp', '-/+')
    s = s.replace(r'\nabla', 'nabla').replace(r'\partial', 'partial')
    s = s.replace(r'\hat{', '').replace(r'\hat', '')
    s = s.replace(r'\bar{', '').replace(r'\bar', '')
    s = s.replace(r'\vec{', '').replace(r'\vec', '')
    s = s.replace(r'\dot{', '').replace(r'\dot', '')
    s = s.replace(r'\ddot{', '').replace(r'\ddot', '')
    s = s.replace(r'\overline{', '').replace(r'\overline', '')

    # Subscripts: x_{abc} -> x_abc, x_{a} -> x_a
    # Handle nested braces by repeated substitution
    for _ in range(5):
        s = re.sub(r'_(\{[^{}]*\})', lambda m: '_' + m.group(1).strip('{}'), s)

    # Superscripts: x^{abc} -> x^abc
    for _ in range(5):
        s = re.sub(r'\^(\{[^{}]*\})', lambda m: '^' + m.group(1).strip('{}'), s)

    # Simple subscripts (no braces): x_a -> x_a (already fine)
    # Simple superscripts: x^a -> x^a (already fine)

    # \lceil ... \rceil -> ceil(...)
    s = re.sub(r'\\lceil\s*(.*?)\s*\\rceil', r'ceil(\1)', s)
    # \lfloor ... \rfloor -> floor(...)
    s = re.sub(r'\\lfloor\s*(.*?)\s*\\rfloor', r'floor(\1)', s)

    # \cdot -> *
    s = s.replace(r'\cdot', '*')
    # \times -> *
    s = s.replace(r'\times', '*')
    # \leq -> <=
    s = s.replace(r'\leq', '<=').replace(r'\le', '<=')
    # \geq -> >=
    s = s.replace(r'\geq', '>=').replace(r'\ge', '>=')
    # \neq -> !=
    s = s.replace(r'\neq', '!=').replace(r'\ne', '!=')
    # \approx -> ~
    s = s.replace(r'\approx', '~').replace(r'\simeq', '~')
    # \equiv -> ==
    s = s.replace(r'\equiv', '==')
    # \in -> in
    s = s.replace(r'\in', 'in')
    # \notin -> not in
    s = s.replace(r'\notin', 'not in')
    # \subset -> subset
    s = s.replace(r'\subset', 'subset')
    # \subseteq -> subset of
    s = s.replace(r'\subseteq', 'subset of')
    # \cup -> union
    s = s.replace(r'\cup', 'union')
    # \cap -> intersection
    s = s.replace(r'\cap', 'intersection')
    # \forall -> for all
    s = s.replace(r'\forall', 'for all')
    # \exists -> exists
    s = s.replace(r'\exists', 'exists')
    # \rightarrow -> ->
    s = s.replace(r'\rightarrow', '->').replace(r'\to', '->')
    # \Rightarrow -> =>
    s = s.replace(r'\Rightarrow', '=>')
    # \leftarrow <-
    s = s.replace(r'\leftarrow', '<-')
    # \sum -> sum
    s = s.replace(r'\sum', 'sum')
    # \prod -> prod
    s = s.replace(r'\prod', 'prod')
    # \infty -> infinity
    s = s.replace(r'\infty', 'infinity')
    # \% -> %
    s = s.replace(r'\%', '%')
    # \, (thin space) -> space
    s = s.replace(r'\,', ' ')
    # \; (medium space) -> space
    s = s.replace(r'\;', ' ')
    # \quad -> space
    s = s.replace(r'\quad', ' ')
    # \langle -> <  and \rangle -> >  (tuple delimiters)
    s = s.replace(r'\langle', '<').replace(r'\rangle', '>')
    # Strip spaces adjacent to angle brackets: '< H' -> '<H', ' >' -> '>'
    s = re.sub(r'<\s+', '<', s)
    s = re.sub(r'\s+>', '>', s)

    # \{ and \} (escaped braces in LaTeX) -> empty (remove both the
    # backslash and the brace, leaving no literal backslash)
    s = s.replace(r'\{', '').replace(r'\}', '')

    # Remove remaining braces
    s = s.replace('{', '').replace('}', '')

    # Clean up whitespace
    s = re.sub(r'\s+', ' ', s).strip()
    return s


if __name__ == '__main__':
    tests = [
        ('$f_s = 1\\,\\text{kHz}$', 'f_s = 1 kHz'),
        ('$T_i$', 'T_i'),
        ('$\\tau_{\\text{tick}}$', 'tau_tick'),
        ('$C_{\\text{isr}}$', 'C_isr'),
        ('$U < 1$', 'U < 1'),
        ('$60\\%$', '60%'),
        ('$R(D)$', 'R(D)'),
        ('$\\sum w_i = 1$', 'sum w_i = 1'),
        ('$\\lceil R_2/T_1 \\rceil$', 'ceil(R_2/T_1)'),
        ('$\\mathcal{E}$', 'E'),
        ('$t_{\\text{detect}} + t_{\\text{dispatch}}$', 't_detect + t_dispatch'),
    ]
    for input_text, expected in tests:
        result = latex_to_plain(input_text)
        status = 'OK' if result == expected else 'FAIL'
        print(f'{status}: {input_text!r} -> {result!r} (expected {expected!r})')
