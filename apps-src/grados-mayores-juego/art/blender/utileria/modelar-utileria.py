"""Expreso Tonal / Astra. Ejecutar con bpy 4.5.3. UTIL_RENDER=1 para contacto visual."""
import sys, os, json, math
from pathlib import Path
import bpy
from mathutils import Vector, Matrix
ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT.parent))
from kit import B, T, lin, make, bevel, setup, g_box, g_cyl, g_lathe, g_torus, g_prism
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
COL = bpy.data.collections.new('Utileria')
scene.collection.children.link(COL)
setup(COL, 22122026)
PIECE = ''

def mat(name, color, kind='paint'):
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*lin(color), 1)
    m['kind'] = kind
    m.use_nodes = True
    p = m.node_tree.nodes.get('Principled BSDF')
    a = m.node_tree.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'Color'
    m.node_tree.links.new(a.outputs['Color'], p.inputs['Base Color'])
    p.inputs['Metallic'].default_value = .72 if kind == 'metal' else 0
    p.inputs['Roughness'].default_value = .42 if kind == 'metal' else .8
    if kind == 'lamp':
        m.node_tree.links.new(a.outputs['Color'], p.inputs['Emission Color'])
        p.inputs['Emission Strength'].default_value = 2
    return m
IRON=mat('Hierro pavonado','#303634','metal'); BRASS=mat('Laton antiguo','#b18a49','metal')
WOOD=mat('Roble curtido','#71513a'); ROPE=mat('Cuerda y mimbre','#ac9162')
WHITE=mat('Marfil','#e3dcc4'); RED=mat('Rojo ferroviario','#a83225')
GOLD=mat('Seda ocre','#c59a38'); BLACK=mat('Carbon','#202624')
STONE=mat('Caliza','#aba99b'); GLASS=mat('Aislador verde','#80b4a6','metal')
LAMP=mat('Cristal blanco','#ffffff','lamp')

def mk(name, geo, material, pos=(0,0,0), rot=(0,0,0), bev=0):
    o=make(PIECE+' / '+name,*geo,material,T(pos,rot)); o['piece']=PIECE
    if bev: bevel(o,bev,1)
    return o

def box(name,size,pos,m=IRON,bev=0,rot=(0,0,0)):
    return mk(name,g_box(*size),m,pos,rot,bev)
def cyl(name,r,h,pos,m=IRON,seg=12,rot=(0,0,0)):
    return mk(name,g_cyl(r,r,h,seg),m,pos,rot)
def lat(name,profile,pos,m=IRON,seg=12):
    return mk(name,g_lathe(profile,seg),m,pos)
def ring(name,r,t,pos,m=BRASS,seg=20,rot=(0,0,0)):
    return mk(name,g_torus(r,t,seg,4),m,pos,rot)
def rod(name,a,b,r=.025,m=IRON,sides=6):
    a,b=Vector(a),Vector(b)
    M=Matrix.Translation((a+b)/2) @ Vector((0,1,0)).rotation_difference(b-a).to_matrix().to_4x4()
    o=make(PIECE+' / '+name,*g_cyl(r,r,(b-a).length,sides),m,M); o['piece']=PIECE
    return o
def globe(name,pos,r,m=LAMP,sy=1,seg=16):
    return lat(name,[(max(.001,r*math.sin(math.pi*i/8)), -r*sy*math.cos(math.pi*i/8)) for i in range(9)],pos,m,seg)
def base(h):
    lat('Pedestal fundido',[(.001,0),(.33,0),(.33,.12),(.23,.17),(.21,.42),(.14,.55)],(0,0,0))
    cyl('Fuste',.075,h-.6,(0,(h+.5)/2,0))
    for y in (.55,h-.25): cyl('Collarin',.115,.09,(0,y,0),BRASS)

PIECE='semaphoreMast'
lat('Zapata',[(.001,0),(.38,0),(.38,.14),(.26,.24),(.22,.5)],(0,0,0))
for x in (-.14,.14):
    for z in (-.12,.12): rod('Angular', (x,.3,z),(x*.65,4.28,z*.65),.028)
for j in range(10):
    y=.4+j*.37
    for z in (-.12,.12): rod('Celosia',(-.14,y,z),(.14,y+.37,z),.018,sides=4)
    rod('Peldaño',(-.20,y,-.23),(.20,y,-.23),.018)
for x in (-.20,.20): rod('Escalerilla',(x,.35,-.23),(x,4.18,-.23),.02)
rod('Eje del brazo',(0,3.6,-.05),(0,3.6,.09),.065,m=BRASS)
lat('Aguja',[(.12,4.22),(.12,4.29),(.065,4.36),(.001,4.6)],(0,0,0),BRASS)
PIECE='semaphoreArm'
mk('Paleta',g_prism([(0,-.12),(1.5,-.17),(1.5,.17),(0,.12)],.055),RED,bev=.008)
box('Franja frontal',(.16,.306,.008),(1.14,0,.034),WHITE)
box('Franja posterior',(.16,.306,.008),(1.14,0,-.034),WHITE)
box('Contrapeso',(.28,.28,.14),(-.35,0,0),IRON,.015)
rod('Biela',(-.35,0,0),(0,0,0),.045)
ring('Aro optico',.17,.028,(-.19,-.32,0))
rod('Soporte optico',(0,0,0),(-.19,-.32,0),.025)
cyl('Buje',.085,.12,(0,0,0),BRASS,rot=(math.pi/2,0,0))
PIECE='semaphoreLamp'
globe('Cristal', (0,0,0),.13,LAMP,sy=1,seg=12)
PIECE='advanceMast'
base(3.1)
for x in (-.26,.26):
    rod('Brazo farol',(0,2.7,0),(x,2.7,0),.035)
    cyl('Caja farol',.13,.28,(x,2.85,0))
    globe('Vidrio farol',(x,2.85,.12),.08)
lat('Remate',[(.13,3),(.001,3.1)],(0,0,0),BRASS)
PIECE='advanceDisc'
cyl('Disco',.505,.045,(0,0,0),GOLD,32,(math.pi/2,0,0))
ring('Cerco',.505,.02,(0,0,0),IRON,32)
for z in (-.028,.028): box('Banda negra',(.96,.15,.009),(0,0,z),BLACK)
PIECE='telegraphPole'
lat('Pino creosotado',[(.001,0),(.16,0),(.115,6.55),(.001,6.6)],(0,0,0),WOOD,8)
for y in (5.5,6.15):
    box('Cruceta',(2.5,.13,.16),(0,y,0),WOOD)
    for x in (-1.05,-.55,.55,1.05):
        cyl('Espiga',.025,.18,(x,y+.12,0),IRON,6)
        lat('Aislador',[(.075,0),(.085,.05),(.05,.09),(.075,.13),(.04,.19)],(x,y+.15,0),GLASS,6)
    for x in (-1,1): rod('Tirante',(0,y-.6,0),(x,y,0),.018,sides=4)
PIECE='milestone'
mk('Piedra tallada',g_prism([(-.22,0),(.22,0),(.22,.71),(.15,.85),(-.15,.85),(-.22,.71)],.28),STONE,bev=.012)
box('Cartela',(.31,.26,.012),(0,.5,.15),WHITE)
# III tallado en negro, legible sin textura.
for x in (-.075,0,.075): box('Marca III',(.021,.15,.006),(x,.5,.16),BLACK)
PIECE='fence'
for z in (-1.88,0,1.88):
    mk('Estaca',g_prism([(-.07,0),(.07,0),(.065,1.12),(0,1.22),(-.065,1.14)],.14),WOOD,(0,0,z))
for y in (.43,.89): box('Travesaño',(.1,.13,4),(0,y,0),WOOD)
rod('Riostra',(0,.35,-1.8),(0,1,1.8),.045,WOOD,4)
PIECE='bufferLamp'
base(3.65)
lat('Caliz',[(.09,3.48),(.25,3.57),(.23,3.62)],(0,0,0),BRASS)
globe('Globo opalino',(0,3.85,0),.25,LAMP)
lat('Corona',[(.22,4.04),(.13,4.11),(.001,4.2)],(0,0,0))
for x in (-.23,.23): rod('Jaula',(x,3.62,0),(x,4.04,0),.015)
PIECE='balloon'
# Envolvente -10..10; barquilla hasta -16: altura total 26.
profile=[(.12,-10),(2.2,-8.8),(4.5,-6.8),(6.7,-3.5),(7.5,0),(7.0,4),(5.3,7.2),(2.8,9.3),(.001,10)]
lat('Seda de gajos',profile,(0,0,0),GOLD,48)
for k in range(16):
    a=k*math.tau/16
    pts=[(r*math.cos(a),y,r*math.sin(a)) for r,y in profile[:-1]]
    for p,q in zip(pts,pts[1:]): rod('Costura y red',p,q,.035,ROPE,4)
    rod('Suspension',pts[0],(math.cos(a)*1.25,-14,math.sin(a)*.9),.035,ROPE,4)
for r,y in ((4.53,-6.8),(6.73,-3.5),(7.53,0),(7.03,4)):
    ring('Red horizontal',r,.035,(0,y,0),ROPE,32,(math.pi/2,0,0))
lat('Faldon',[(2.2,-8.8),(1.3,-11.3)],(0,0,0),RED,32)
box('Fondo barquilla',(2.6,.16,1.9),(0,-15.92,0),WOOD,.035)
for y in [-15.8+i*.16 for i in range(12)]:
    for z in (-.95,.95): box('Mimbre horizontal',(2.6,.08,.08),(0,y,z),ROPE)
    for x in (-1.3,1.3): box('Mimbre lateral',(.08,.08,1.9),(x,y,0),ROPE)
for x in (-1.25,-.65,0,.65,1.25):
    for z in (-.95,.95): rod('Montante cesta',(x,-15.9,z),(x,-14,z),.045,WOOD,4)
PIECE='ship'
# Quadernas: proa -Z; casco cerrado bajo la flotacion.
stations=[(-17,.05),(-14,2.1),(-9,3.3),(5,3.5),(13,2.8),(17,1.7)]
v=[]
for z,w in stations: v.extend([(-w,1.7,z),(-w*.85,-.9,z),(-w*.4,-2.6,z),(w*.4,-2.6,z),(w*.85,-.9,z),(w,1.7,z)])
f=[]
for j in range(5):
    for k in range(5): f.append((j*6+k,j*6+k+1,(j+1)*6+k+1,(j+1)*6+k))
f += [tuple(range(5,-1,-1)),tuple(range(30,36))]
mk('Casco remachado',(v,f),IRON)
verts=[(-w,1.7,z) for z,w in stations]+[(w,1.7,z) for z,w in reversed(stations)]
mk('Cubierta',(verts,[tuple(range(12))]),WOOD)
for z,w in stations[1:]:
    for s in (-1,1): rod('Candeleros',(s*w,1.7,z),(s*w,2.6,z),.035)
for s in (-1,1):
    for (z,w),(zz,ww) in zip(stations,stations[1:]):
        rod('Pasamanos',(s*w,2.6,z),(s*ww,2.6,zz),.035,BRASS)
        rod('Cinturon',(s*w,1.35,z),(s*ww,1.35,zz),.065,WHITE)
box('Superestructura',(4.4,2.4,8),(0,2.9,2),WHITE,.06)
box('Puente',(4.8,1.7,3),(0,4.95,-.5),WHITE,.045)
box('Alero',(5.2,.16,3.4),(0,5.88,-.5),WOOD,.025)
for x in (-1.7,-.85,0,.85,1.7): box('Cristal puente',(.63,.8,.04),(x,5.1,-2.025),GLASS)
for z in (-1,1,3,5):
    for s in (-1,1):
        ring('Ojo de buey',.25,.045,(s*2.23,3.1,z),BRASS,12,(0,math.pi/2,0))
        cyl('Vidrio',.21,.035,(s*2.25,3.1,z),GLASS,12,(0,0,math.pi/2))
cyl('Chimenea',.85,3.5,(0,6,3),RED,20)
cyl('Boca chimenea',.94,.42,(0,7.65,3),BLACK,20)
for x in (-1.4,1.4):
    cyl('Ventilador',.22,1.5,(x,4.9,4),BRASS)
    globe('Sombrerete',(x,5.65,4),.3,BRASS)
rod('Mastil proa',(0,1.7,-9),(0,8,-9),.12)
rod('Pluma grua',(0,3.5,-9),(2.5,7.6,-13),.14)
rod('Cable pluma',(0,8,-9),(2.5,7.6,-13),.025)
rod('Cable batisfera',(2.5,7.6,-13),(2.5,3.5,-13),.024)
globe('Batisfera',(2.5,2.55,-13),.95,BRASS,seg=20)
ring('Escotilla batisfera',.32,.07,(2.5,2.55,-12.1),IRON)
cyl('Cristal batisfera',.27,.06,(2.5,2.55,-12.07),GLASS,16,(math.pi/2,0,0))
for z in (9,12):
    box('Escotilla cubierta',(1.7,.3,1.4),(0,1.9,z),WOOD,.03)
    for s in (-1,1): cyl('Bita',.13,.5,(s*2,1.95,z),IRON)

# Color por esquina: variacion determinista espacial, vetas y corrosion localizada.
for ob in COL.objects:
    me=ob.data; m=me.materials[0]; base=m.diffuse_color
    attr=me.color_attributes.new(name='Color',type='FLOAT_COLOR',domain='CORNER')
    me.color_attributes.active_color=attr
    for loop in me.loops:
        p=me.vertices[loop.vertex_index].co; x,y,z=p
        wave=math.sin(x*37+y*29+z*19)*math.sin(z*7+x*11)
        grain=math.sin(x*85+y*52+math.sin(z*3))
        factor=1 if m==LAMP else 1+.09*wave+(.10*grain if m in (WOOD,ROPE) else .025*grain)
        c=[min(1,max(0,base[i]*factor*ob['tint'][i])) for i in range(3)]
        if m==IRON and wave>.45:
            rust=lin('#79482d'); c=[c[i]*.7+rust[i]*.3 for i in range(3)]
        attr.data[loop.index].color=(*c,1)

LIMITS={'semaphoreMast':3500,'semaphoreArm':3500,'semaphoreLamp':500,'advanceMast':3500,'advanceDisc':3500,'telegraphPole':900,'milestone':200,'balloon':6000,'ship':9000,'bufferLamp':3500,'fence':160}
PIVOTS={k:[0,0,0] for k in LIMITS}
PIVOTS['semaphoreArm']=[0,3.6,.09]
PIVOTS['semaphoreLamp']=[-.19,3.28,.09]
PIVOTS['advanceDisc']=[0,2.45,.15]
bpy.context.view_layer.update()
dg=bpy.context.evaluated_depsgraph_get()
def three(p): return (p.x,p.z,-p.y)
def harvest(piece):
    buckets={}
    for ob in COL.objects:
        if ob['piece']!=piece: continue
        ev=ob.evaluated_get(dg); me=ev.to_mesh(); me.calc_loop_triangles()
        mw=ob.matrix_world; nm=mw.to_3x3().inverted().transposed()
        colors=me.color_attributes['Color']
        for tri in me.loop_triangles:
            kind=me.materials[tri.material_index]['kind']
            b=buckets.setdefault(kind,dict(kind=kind,position=[],normal=[],color=[],index=[],lookup={}))
            for li in tri.loops:
                p=three(mw@me.vertices[me.loops[li].vertex_index].co)
                n=three((nm@me.corner_normals[li].vector).normalized())
                c=colors.data[li].color[:3]
                key=tuple(round(t,6) for t in (*p,*n,*c))
                idx=b['lookup'].get(key)
                if idx is None:
                    idx=len(b['position'])//3; b['lookup'][key]=idx
                    b['position'].extend(key[:3]); b['normal'].extend(key[3:6]); b['color'].extend(key[6:])
                b['index'].append(idx)
        ev.to_mesh_clear()
    for b in buckets.values(): del b['lookup']
    return list(buckets.values())
payload=dict(generator='Astra / Blender '+bpy.app.version_string,space='three: Y up, track -Z, metres; local pieces',pieces={k:harvest(k) for k in LIMITS},pivots=PIVOTS)
counts={k:sum(len(b['index'])//3 for b in blocks) for k,blocks in payload['pieces'].items()}
for k,n in counts.items():
    if not 0<n<=LIMITS[k]: raise RuntimeError(f'{k}: {n} triangles, limit {LIMITS[k]} — JSON not written')
    for b in payload['pieces'][k]:
        assert len(b['position'])==len(b['normal'])==len(b['color'])
        assert all(math.isfinite(x) for field in ('position','normal','color') for x in b[field])
print('UTIL_TRIANGLES',json.dumps(counts))
# Solo se escribe src cuando el integrador ejecuta este generador.
out=ROOT.parent.parent.parent/'src'/'3d'/'assets'/'utileria.json'
out.parent.mkdir(parents=True,exist_ok=True)
tmp=out.with_suffix('.json.tmp'); tmp.write_text(json.dumps(payload,separators=(',',':')),encoding='utf-8'); tmp.replace(out)
if os.environ.get('UTIL_RENDER','0').lower() in ('1','true','yes'):
    layout={'ship':(-13,2.6,0),'balloon':(22,16,0),'semaphoreMast':(-25,0,24),'semaphoreArm':(-25,0,24),'semaphoreLamp':(-25,0,24),'advanceMast':(-20,0,24),'advanceDisc':(-20,0,24),'telegraphPole':(-14,0,24),'milestone':(-9,0,24),'bufferLamp':(-4,0,24),'fence':(2,0,24)}
    for ob in COL.objects: ob.location+=B(Vector(layout[ob['piece']])+Vector(PIVOTS[ob['piece']]))
    world=bpy.data.worlds.new('Estudio'); scene.world=world; world.use_nodes=True
    world.node_tree.nodes['Background'].inputs[0].default_value=(.32,.4,.48,1)
    world.node_tree.nodes['Background'].inputs[1].default_value=.5
    bpy.ops.object.light_add(type='SUN',rotation=(.45,-.5,-.4)); bpy.context.object.data.energy=3
    bpy.ops.object.camera_add(); cam=bpy.context.object; cam.location=B((52,35,65))
    cam.rotation_euler=(B((0,11,2))-cam.location).to_track_quat('-Z','Y').to_euler()
    cam.data.type='ORTHO'; cam.data.ortho_scale=80; scene.camera=cam
    scene.render.engine='CYCLES'; scene.cycles.samples=48; scene.cycles.use_denoising=True
    scene.view_settings.view_transform='AgX'
    scene.render.resolution_x=1800; scene.render.resolution_y=900; scene.render.resolution_percentage=100
    scene.render.image_settings.file_format='PNG'; scene.render.filepath=str(ROOT/'render-conjunto.png')
    bpy.ops.render.render(write_still=True)
print('UTIL_OK',out)
