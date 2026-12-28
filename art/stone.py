"""The stone on its own, from the last frame of the opening film: the closing scene and the texture in the footer.
   blender -b -P stone.py -- <out dir> <scene|macro>          renders with film.py, without the letters, cropped to one area"""
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__)); at = sys.argv.index('--'); out, kind = sys.argv[at + 1:at + 3]
width, area = {'scene': (6400, '.0,.47,.36,.98'), 'macro': (22000, '.322,.392,.56,.80')}[kind]
sys.argv[at + 1:] = [out, 'wide', '509', '64', str(width)]
code = open(os.path.join(HERE, 'film.py')).read()
code = code.replace('import time\nfor m_ in frames:', 'import time\nr_=sc.render; r_.use_border=True; r_.use_crop_to_border=True; r_.border_min_x,r_.border_max_x,r_.border_min_y,r_.border_max_y=' + area + '\nfor m_ in frames:')
code = code.replace('bpy.context.view_layer.update()\n', '[show(o,False) for o in list(letters)+[letN,letE]]; bpy.context.view_layer.update()\n', 1)
exec(compile(code.replace('os.path.abspath(__file__)', repr(os.path.join(HERE, 'film.py'))), 'film.py', 'exec'))
