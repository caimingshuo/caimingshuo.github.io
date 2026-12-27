// One scene module per small family. Keep uncommon models out of the opening path.
window.HomepageObjects = function(host, spec, settings={}) {
    const key=spec.id.slice(4);
    const paths={
        audio:['tape','vinyl','synth','monitor','keys'],
        transit:['beacon','jet','orbiter','circuit','harbour'],
        atelier:['observatory','lamp','watch','mobile','puzzle'],
        places:['lantern','ramen','habitat','espresso','wind']
    };
    const family=Object.keys(paths).find(k=>paths[k].includes(key));
    const encore=['tape','vinyl','circuit','monitor','espresso'].includes(key);
    const poster='assets/themes/objects/'+key+'.webp?v=104';
    const installation=!!settings.scene||encore||['keys','synth','lamp','lantern','habitat'].includes(key);
    // Directly manipulate mechanisms with an intermediate position worth
    // examining. Other models use a discrete switch or a one-shot gesture.
    const travel={
        beacon:'Periscope height',orbiter:'Solar array fold',
        observatory:'Telescope angle',watch:'Wind hands',
        mobile:'Swing angle',puzzle:'Turn layers',harbour:'Cargo height',
        jet:'Barrel roll angle'
    };
    let remove,done=false;
    Promise.all([
        import('./renderer.js?v=103'),
        import('./'+family+'.js?v=103'),
        installation && import('./stage.js?v=103'),
        settings.scene || (installation && import('./'+key+'-scene.js?v=104'))
    ]).then(([studio,models,stage,scene])=>{
        if(done)return;
        const model = settings.model ? settings.model(models[key]) : models[key];
        if (installation) remove=stage.mount(host,scene,studio,model,poster);
        else remove=studio.mount(host,{title:'3D '+spec.name,poster,interactive:true,travel:travel[key],...model});
    }).catch(error=>{
        if(done)return;
        console.warn(error);
        if(encore)host.classList.remove('recast','still');
        const img=document.createElement('img');
        img.src=poster;img.alt=spec.name;host.replaceChildren(img);
    });
    return ()=>{done=true;remove?.();};
};
