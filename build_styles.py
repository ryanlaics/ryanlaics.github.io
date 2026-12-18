"""Run after editing CSS or JS. The generated stylesheet ships with the static site."""
from pathlib import Path
from hashlib import sha256
import subprocess, re, os

os.chdir(Path(__file__).resolve().parent)
css = Path('assets/css')
vendor = Path('assets/vendor/bootstrap-icons/bootstrap-icons.css').read_text()
parts = [vendor.replace('./fonts/', '../vendor/bootstrap-icons/fonts/')]
parts.extend((css / (name+'.css')).read_text() for name in ('site','editorial','guide','homepage'))
data = subprocess.run(['npx','--yes','esbuild@0.28.2','--loader=css','--minify','--legal-comments=inline'],
                      input='\n'.join(parts).encode(), stdout=subprocess.PIPE, check=True).stdout
(css/'bundle.min.css').write_bytes(data)
index = Path('index.html')
index.write_text(re.sub(r'(assets/(?:css|js)/[\w.-]+)\?v=[a-z0-9]+',
    lambda m:m[1]+'?v='+sha256(Path(m[1]).read_bytes()).hexdigest()[:10], index.read_text()))
