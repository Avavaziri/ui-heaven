# Rebuilds demo-standalone.html (CSS and JS inlined) after ui-heaven.css or ui-heaven.js change. Run: python -I build-demo.py
import io, os
here = os.path.dirname(os.path.abspath(__file__))
r = lambda n: io.open(os.path.join(here, n), encoding='utf-8').read()
h = r('demo.html').replace('<script src="ui-heaven.js"></script>', '<script>\n' + r('ui-heaven.js') + '\n</script>')
h = h.replace('<link rel="stylesheet" href="ui-heaven.css">', '<style>\n' + r('ui-heaven.css') + '\n</style>')
io.open(os.path.join(here, 'demo-standalone.html'), 'w', encoding='utf-8').write(h)
