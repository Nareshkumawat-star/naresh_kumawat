const services = {Website:"Development",Branding:"Engineering",Copywriting:"Collaboration",Logo:"GitHub"};
// Keep the published motion wrappers and their variants. Only swap their media and data.
export function personalize(raw, config, module, file) {
  const portrait = JSON.stringify(config.portrait);
  if (!module) {
    const project = config.projects[file?.match(/^pages\/works\/(\w+)\.html$/)?.[1]];
    if (project) {
      const slots = ['1ms7doj','ik25of','23yp2h','1660ewz','1dhngp4','15cyhsy','1ggybw7','3l06wt'];
      raw = raw.replace(/(<div class="framer-(\w+)"[^>]*><(?:p|h[1-6]) [^>]*>)([^<]+)/g, (match, start, id, value) => {
        const text = id === 'knxcbe' ? services[value] : project.metadata[slots.indexOf(id)];
        return text ? start + text.replaceAll('&','&amp;').replaceAll('<','&lt;') : match;
      });
    }
    // The initial HTML stores the hero headline one word per span.
    return raw.replace(/<h1 [^>]*data-styles-preset="Qexay1Q8Q">.*?<\/h1>/g, heading =>
      heading.replace(/>Beyond<\/span> <span [^>]*>Visuals\./,'>Beyond Visuals.')
        .replace(/>Built<\/span> <span [^>]*>with<\/span> <span [^>]*>Vision\./,'>Built with Vision.'))
      .replace(/<video src="[^"]*Qc6dhgl[^"]*"[^>]*><\/video>/g,
      '<img class="eye-portrait" alt="" src='+portrait+'>')
      .replace('<head>', '<head><style>.eye-portrait{height:100%;width:100%;display:block;object-fit:cover;object-position:50% 50%}</style>')
  }
  return projectDetails(raw,config.projects)
    .replace(/y\(Ut,\{backgroundColor:[^{}]+Qc6dhgl[^{}]+style:\{[^}]+\}[^}]*?Ss\(\{dfPbpe5T9:\{playing:!0\}\},p,_\)\}\)/g,
      'y("img",{className:"eye-portrait",alt:"",src:'+portrait+'})')
    .replace('hKNDM8y0W:10,id:`lmlpl1WGt`','hKNDM8y0W:500,id:`lmlpl1WGt`')
    .replace('hKNDM8y0W:99,id:`tGSYfnLdg`','hKNDM8y0W:6,id:`tGSYfnLdg`')
    .replace('qabb3EoZI:70,','qabb3EoZI:0,')
    .replace('hKNDM8y0W:25,id:`eu4hzUh8k`','hKNDM8y0W:17,id:`eu4hzUh8k`')
    .replace('wYs1ULvuB:`%`','wYs1ULvuB:`+`').replace('wYs1ULvuB:`M`','wYs1ULvuB:``')
    .replace('id:`lmlpl1WGt`,layoutId:`lmlpl1WGt`,LyURpMDoC:!0,qabb3EoZI:0','id:`lmlpl1WGt`,layoutId:`lmlpl1WGt`,LyURpMDoC:!0,qabb3EoZI:490')
    .replace('children:`Built with Vision.`})}),className:`framer-pd514a`','children:`DEVELOPMENT.`})}),className:`framer-pd514a`')
    .replaceAll('wwqV83DVb:`2024`','wwqV83DVb:`2025`')
    .replaceAll('children:`4.9`','children:`2★`').replaceAll('children:`/5`','children:``')
    .replaceAll('300+ Reviews on','Competitive programming on').replaceAll(' Clutch`',' CodeChef`')
    .replace('kh_FaThK_:`cal.com`,layoutId:`s36uAz_zE`','kh_FaThK_:`'+config.social.x+'`,layoutId:`s36uAz_zE`')
    .replace('kh_FaThK_:`cal.com`,layoutId:`pgKX_NI0q`','kh_FaThK_:`'+config.social.behance+'`,layoutId:`pgKX_NI0q`')
    .replaceAll('VTk0Fn6uz:`CONTACT US`','VTk0Fn6uz:`MY GITHUB`')
    .replace('X1eDzV2AD:e[0]', 'X1eDzV2AD:`'+config.social.instagram+'`')
    .replace('X1eDzV2AD:`cal.com`','X1eDzV2AD:`'+config.social.instagram+'`')
    .replaceAll('children:`$`','children:``').replaceAll('children:`/mo`','children:za({BDH6Er3Rr:{label:" + total"},kvfp65exJ:{label:" + total"}},k,re)?.label??"+ solved"')
    .replaceAll('children:`Monthly`','children:`Solved`').replaceAll('children:`Annual `','children:`Combined`')
    .replaceAll('children:`-20%`','children:`★`')
    .replaceAll('q_q5bEyLW:5999','q_q5bEyLW:300').replaceAll('q_q5bEyLW:8999','q_q5bEyLW:500')
    .replaceAll('ENgppQJfc:4999','ENgppQJfc:800').replaceAll('ENgppQJfc:7999','ENgppQJfc:800')
}

// Reuse the eight text slots in the existing project detail layout.
function projectDetails(source, projects) {
  if (!source.includes('cbIS0hMD8:xe=')) return source;
  source = source.replace('type:N.String,value:e.readString()', 'type:N.String,value:(s=>Object.hasOwn(serviceLabels,s)?serviceLabels[s]:s)(e.readString())');
  source = 'const serviceLabels='+JSON.stringify(services)+';\n'+source;
  const values = Object.fromEntries(Object.values(projects).map(p => [p.name,p.metadata]));
  const slots = ['xe','Se','Ne','Pe','Fe','Le','Re','ze'];
  return source.replace('...Be}=Oi(e),Ve=', '...Be}=Oi(e),details='+JSON.stringify(values)+'[j],Ve=')
    .replace(/text:(xe|Se|Ne|Pe|Fe|Le|Re|ze),verticalAlignment/g,
      (_,id) => 'text:details?.['+slots.indexOf(id)+']??'+id+',verticalAlignment');
}


