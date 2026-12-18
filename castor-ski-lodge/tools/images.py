"""Otimiza as fotos originais do site atual (castorskilodge.com) para WebP responsivo.
Uso: python3 tools/images.py <pasta_com_originais>
Gera dist/assets/img/<nome>-<largura>.webp e content/images.json (dimensoes)."""
import json, os, sys
from PIL import Image, ImageOps

SRC = sys.argv[1]
OUT = os.path.join(os.path.dirname(__file__), '..', 'dist', 'assets', 'img')
WIDTHS = [720, 1440]
MAP = {
 # exteriores
 'hero-aerial': 'WEB-Ski-Lodge-fondo-2025B_1346.jpg', 'cabin-front': '120_134.jpg',
 'aerial-1': '1-_1__1298.jpg', 'aerial-2': '2_1299.jpg', 'aerial-3': '3_1300.jpg', 'aerial-4': 'lodge_1297.jpg',
 'cabin-forest': 'portada_900.jpg', 'ext-1': 'IMG_2178-_1_-_1__1258.jpg', 'ext-2': 'IMG_2184-_2__1257.jpg',
 'ext-3': 'IMG_2185-_1__1256.jpg', 'ext-4': 'IMG_2210-_1__1309.jpg', 'ext-5': 'IMG_2211-_1__1310.jpg',
 'path-sun': 'Selection2018-_61-of-72__570.jpg', 'cabin-close': 'cabanas-fondo-sin.jpg',
 'aerial-base': 'DJI_20250721095948_0174_D_Mejorado_NR-_1__1265.jpg', 'aerial-rink': 'portada_alpino_1267.jpg',
 # interiores
 'living-fire': '180_SALA_896.jpg', 'living-stone': '6_901.jpg', 'living-23': 'IMG_2274-_1__1301.jpg',
 'living-stairs': 'IMG_2323-_1__1306.jpg', 'kitchen-23': 'IMG_2269__1__1302.jpg', 'kitchen-pano': 'DSC_9734_Pano-_1__1305.jpg',
 'dining-window': 'mesa_comedor_905.jpg', 'bathroom': 'DSC_9687-_1_-_1__1304.jpg', 'amenities': 'DSC_9689-_1__1255.jpg',
 'bedroom-fur': 'IMG_5292-_1_-_1__1308.jpg', 'bedroom-stone': 'cama_grande_904.jpg', 'bedroom-twin': 'IMG_2325-_1__1307.jpg',
 'bedroom-balcony': '105-2_601.jpg', 'bedroom-iron': '105-4_602.jpg', 'bedroom-twin-2': '180-1_598.jpg',
 'jacuzzi-cabin': '2_899.jpg', 'living-105': '105-1_600.jpg', 'living-white': '6_921.jpg', 'living-red': '9_910.jpg',
 'kitchen-105': '10_911.jpg', 'bathroom-double': 'sala_898.jpg', 'window-night': '4_920.jpg',
 'plan-23': '2-3-personas.jpg', 'plan-45': '4-5-personas.jpg', 'plan-67': '6-7-personas.jpg',
 # gastronomia
 'dish-1': 'IMG_2240-_1__1280.jpg', 'dish-2': 'IMG_2249-_1__1279.jpg', 'dish-3': 'IMG_2343-_1__1284.jpg',
 'dish-4': 'IMG_2347-_1__1283.jpg', 'cordero': 'Caracteristicas2_608.jpg', 'cafe': 'coffe.jpg', 'breakfast': 'ok2.jpg',
 'steak': 'home_2_1277.jpg', 'table': 'oki_1278.jpg', 'morada': 'morada.jpg',
 # spa
 'pool': 'DSC_0751-_1__1316.jpg', 'pool-swim': 'IMG_7346-_1__1317.jpg', 'jacuzzi-out': 'IMG_2754-_1__1311.jpg',
 'relax': 'DSC_0763_2-_1__1315.jpg', 'jacuzzi-in': '14_933.jpg', 'massage': '15_938.jpg', 'towels': 'DSC_0854_2-_2__1313.jpg',
 'gym': 'DSC_0825_Pano_1312.jpg', 'relax-room': '4_583.jpg', 'pool-wide': '1-ok_584.jpg',
 # actividades y lockers
 'kids-club': 'Kids-club.jpg', 'rink': 'Captura_de_pantalla_2026_02_11_172524_1239.jpg', 'nordic': 'Esqui-de-fondo.jpg',
 'lockers-1': '1655____2_1249_1295.jpg', 'lockers-2': '1_1294.jpg', 'lockers-3': '1655____GALERIA_1_642_1293.jpg',
}
os.makedirs(OUT, exist_ok=True)
manifest = {}
for name, f in MAP.items():
    im = ImageOps.exif_transpose(Image.open(os.path.join(SRC, f))).convert('RGB')
    w, h = im.size
    widths = sorted({min(x, w) for x in (WIDTHS + ([2000] if name == 'hero-aerial' else []))})
    plan = name.startswith('plan-')
    for tw in widths:
        r = im if tw == w else im.resize((tw, round(h * tw / w)), Image.LANCZOS)
        r.save(os.path.join(OUT, f'{name}-{tw}.webp'), 'WEBP', quality=82 if plan else 70, method=6)
    manifest[name] = {'w': w if w < max(widths) else max(widths), 'h': round(h * max(widths) / w) if w >= max(widths) else h, 'widths': widths}
    # dimensoes de referencia = maior variante
    big = max(widths); manifest[name] = {'w': big, 'h': round(h * big / w), 'widths': widths}
# imagem para compartilhar (Open Graph) em JPG 1200x630
im = Image.open(os.path.join(SRC, MAP['cabin-front'])).convert('RGB')
ImageOps.fit(im, (1200, 630), Image.LANCZOS, centering=(0.5, 0.45)).save(os.path.join(OUT, 'og.jpg'), quality=80, optimize=True, progressive=True)
json.dump(manifest, open(os.path.join(os.path.dirname(__file__), '..', 'content', 'images.json'), 'w'), indent=1)
print(len(manifest), 'imagens')
