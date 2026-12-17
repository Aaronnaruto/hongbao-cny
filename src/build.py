"""Build the GitHub Pages file: src/index.html + mqtt.min.js inlined -> ../index.html (one file to serve)."""
import pathlib
here = pathlib.Path(__file__).resolve().parent
s = (here / 'index.html').read_text(); m = (here / 'mqtt.min.js').read_text()
assert '</script' not in m.lower()
i = s.index('<script>')
(here.parent / 'index.html').write_text(s[:i] + '<script>/* mqtt.js v5 (MIT) */\n' + m + '\n</script>\n' + s[i:])
print('built', here.parent / 'index.html')
