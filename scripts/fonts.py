"""Trim the two variable fonts to the axes the site uses. Run once after a font update."""
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
B='node_modules/@fontsource-variable/'
f=TTFont(B+'archivo/files/archivo-latin-standard-normal.woff2')
print([(a.axisTag,a.minValue,a.defaultValue,a.maxValue) for a in f['fvar'].axes])
f=instancer.instantiateVariableFont(f,{'wdth':(62,100,100),'wght':(400,400,900)}); f.flavor='woff2'; f.save('src/fonts/archivo.woff2')
f=TTFont(B+'newsreader/files/newsreader-latin-standard-normal.woff2')
print([(a.axisTag,a.minValue,a.defaultValue,a.maxValue) for a in f['fvar'].axes])
f=instancer.instantiateVariableFont(f,{'opsz':72,'wght':300}); f.flavor='woff2'; f.save('src/fonts/newsreader.woff2')
