// One scene module per small family. Keep uncommon models out of the opening path.
window.HomepageObjects = function(host, spec) {
    const key=spec.id.slice(4);
    const paths={
        audio:['tape','vinyl','synth','monitor','keys'],
        transit:['beacon','jet','orbiter','circuit','harbour'],
        atelier:['observatory','lamp','watch','mobile','puzzle'],
        places:['lantern','ramen','habitat','espresso','wind']
    };
    const family=Object.keys(paths).find(k=>paths[k].includes(key));
    const poster='assets/themes/objects/'+key+'.webp';
    let remove,done=false;
    Promise.all([import('./renderer.js'),import('./'+family+'.js')]).then(([studio,models])=>{
        if(done)return;
        remove=studio.mount(host,{title:'3D '+spec.name,poster,...models[key]});
    }).catch(error=>{
        if(done)return;
        console.warn(error);
        const img=document.createElement('img');
        img.src=poster;img.alt=spec.name;host.replaceChildren(img);
    });
    return ()=>{done=true;remove?.();};
};
