"""Validate a VMotion static snapshot, or render it with local Blender.
Usage: python diorama_blender.py scene.json --validate
       blender -b -t 2 --python diorama_blender.py -- scene.json image.png
"""
import json, math, re, sys
from pathlib import Path

def numbers(v,n):
    return isinstance(v,list) and len(v)==n and all(type(x) in (int,float) and math.isfinite(x) and abs(x)<1000 for x in v)

def load(path):
    if path.stat().st_size>30*1024*1024:raise ValueError("Snapshot too large")
    j=json.loads(path.read_text(encoding="utf-8"))
    if j.get("schema")!=1 or j.get("kind")!="vmotion-diorama-snapshot":raise ValueError("Wrong snapshot")
    meshes=j.get("meshes")
    if not isinstance(meshes,list) or not 1<=len(meshes)<=500:raise ValueError("Mesh count")
    total=0
    for m in meshes:
        v=m.get("vertices");ix=m.get("indices")
        if not isinstance(v,list) or not 3<=len(v)<=540000 or len(v)%3 or not numbers(v,len(v)):raise ValueError("Vertices")
        n=len(v)//3;total+=n
        if total>180000:raise ValueError("Geometry budget")
        if not isinstance(ix,list) or not 3<=len(ix)<=1080000 or len(ix)%3 or not all(type(i) is int and 0<=i<n for i in ix):raise ValueError("Triangles")
        if not re.fullmatch(r"#[0-9a-fA-F]{6}",m.get("color","")):raise ValueError("Color")
    c=j.get("camera",{})
    if not numbers(c.get("position"),3) or not numbers(c.get("quaternion"),4) or abs(sum(x*x for x in c["quaternion"])-1)>.01 or type(c.get("zoom")) not in (float,int) or not .5<=c["zoom"]<=2:raise ValueError("Camera")
    return j

def render(j,out):
    import bpy
    from mathutils import Quaternion, Vector
    if out.suffix.lower()!=".png" or out.exists() or not out.parent.is_dir():raise ValueError("New PNG required")
    bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
    def point(x,y,z):return (x,-z,y)
    mats={}
    def material(color):
        if color not in mats:
            m=bpy.data.materials.new(color)
            srgb=[int(color[i:i+2],16)/255 for i in (1,3,5)]
            rgb=[x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in srgb]
            m.diffuse_color=(*rgb,1);mats[color]=m
        return mats[color]
    for i,m in enumerate(j["meshes"]):
        v=m["vertices"];ix=m["indices"];geo=bpy.data.meshes.new("Mesh%03d"%i)
        geo.from_pydata([point(*v[k:k+3]) for k in range(0,len(v),3)],[],[ix[k:k+3] for k in range(0,len(ix),3)])
        geo.update();o=bpy.data.objects.new("Diorama%03d"%i,geo);bpy.context.collection.objects.link(o);o.data.materials.append(material(m["color"]))
    c=j["camera"];data=bpy.data.cameras.new("Hero");cam=bpy.data.objects.new("Hero",data);bpy.context.collection.objects.link(cam)
    cam.location=point(*c["position"]);x,y,z,w=c["quaternion"];cam.rotation_mode="QUATERNION";cam.rotation_quaternion=Quaternion((1,0,0),math.pi/2) @ Quaternion((w,x,y,z));data.type="ORTHO";data.ortho_scale=10.1/c["zoom"]
    scene=bpy.context.scene;scene.camera=cam;scene.render.engine="BLENDER_WORKBENCH";scene.display.shading.light="STUDIO";scene.display.shading.color_type="MATERIAL";scene.display.shading.show_shadows=True;scene.display.shading.show_cavity=True
    scene.render.resolution_x=720;scene.render.resolution_y=720;scene.render.resolution_percentage=100;scene.render.image_settings.file_format="PNG";scene.render.filepath=str(out.resolve());bpy.ops.render.render(write_still=True)
if __name__=="__main__":
    args=sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else sys.argv[1:]
    if len(args)!=2:raise SystemExit(__doc__)
    scene=load(Path(args[0]))
    if args[1]=="--validate":print(json.dumps({"meshes":len(scene["meshes"]),"valid":True,"rendered":False}))
    else:render(scene,Path(args[1]))
