var app=document.getElementById('app'), slide=0;
var art='<svg viewBox="0 0 170 135" aria-hidden="true"><circle cx="87" cy="67" r="61" fill="#ffffff70"/><path fill="#f9bd50" d="M13 44l14-6 6-14 5 14 14 6-14 5-5 14-6-14z"/><g transform="rotate(-10 85 80)"><rect x="29" y="88" width="115" height="29" rx="6" fill="#327bc0"/><rect x="36" y="92" width="108" height="20" rx="4" fill="white"/><rect x="37" y="65" width="109" height="24" rx="5" fill="#18ab8b"/><path fill="#264862" d="M58 36v28q34 23 69 0V36z"/><path fill="#356690" d="M27 35L92 9l67 26-67 26z"/><path stroke="#ffbe47" stroke-width="4" fill="none" d="M92 34l55 9v31"/></g></svg>';
var news=['春季校园开放日预约指南','毕业季如何整理个人学习档案','大学生创新实践周活动安排'];
var articles=['选择感兴趣的学院，提前规划参观路线。开放日设有课程体验和实验室参观。','按入学、在读和毕业三个阶段整理课程记录、实践作品与获奖材料。','周一发布选题，周三开展小组实践，周五在校园展厅分享项目成果。'];
var groups=['学籍','学历','学位','考研'];
var records=[[0,'硕士研究生','计算机科学与技术','在读','2025','3 年'],[0,'本科','软件工程','已毕业','2021','4 年'],[1,'本科','软件工程','已毕业','2021','4 年'],[2,'学士','工学学士学位','已授予','2025','—'],[3,'2025 年','计算机科学与技术','已录取','2025','—']];
var services=['在线验证报告','学历学位认证','出国交流','照片校对','就业服务','学校满意度','个人测评','微专业','专业推荐','学生调查','在线考试','远程面试','论文查重','成绩验证','第二学位'];
var notes=['了解报告的用途与有效期。演示版不生成验证报告。','了解学历与学位的区别，查看对应的示例记录。','整理课程描述、成绩单和语言学习材料。','核对照片与个人资料。演示版没有上传功能。','按岗位整理项目经历，准备简历和面试。','从教学、设施和校园生活三个维度评价学校。','回顾你最享受的课程、实践项目和团队角色。','了解跨专业选修和课程组合。','软件工程侧重系统开发，计算机科学与技术涵盖算法与系统基础。','回顾课程学习、校园活动和实习体验。','考前检查网络、设备与考试安排。','面试前检查摄像头、麦克风与环境。','提交前检查引用格式和参考文献。','查看课程名称、学分和成绩是否一致。','了解跨学科培养及课程要求。'];
function btn(label,to,css){return '<button class="'+(css||'')+'" data-to="'+to+'">'+label+'</button>'}
function head(title,white){return '<header class="'+(white?'white':'')+'">'+btn('‹','back')+'<b>'+title+'</b>'+btn('☰','menu')+'</header>'}
function grid(items){return '<div class="grid">'+items.map(function(pair){return btn('<i>'+pair[0].charAt(0)+'</i>'+pair[0],pair[1])}).join('')+'</div>'}
function service(n){return [services[n],'s'+n]}
function tabs(page){return '<footer>'+['首页','教育档案','测评','就业','我的'].map(function(t,i){var link=['desk','list','s6','s4','me'][i];return btn('<b>'+['⌂','▤','✓','▣','◎'][i]+'</b>'+t,link,page===link?'active':'')}).join('')+'</footer>'}
function banner(){return btn(art+'校园动态　0'+(slide+1)+' / 03<b>'+news[slide]+'</b>阅读详情 ›','n'+slide,'banner')}
function home(){return '<header class="white">'+btn('❧ 青禾校园','home')+btn('☰','menu')+'</header><section><div id="slide">'+banner()+'</div>'+btn('下一条 →','next','link')+news.map(function(t,i){return btn(t,'n'+i,'line')}).join('')+'<br>'+btn('<b>探索适合你的职业方向</b>个人测评　→','s6','banner blue')+grid([['学籍学历学位','choose'],service(2),['个人档案','welcome'],service(8),service(7),service(4),service(10),service(11),service(12),service(13),service(14),service(3)])+'</section>'}
function dialog(menu){return '<div class="mask"><section class="dialog" role="dialog" aria-modal="true"><div class="row"><b>青禾校园</b>'+btn('✕','back')+'</div>'+(menu?btn('校园首页','home','line')+btn('个人档案','welcome','line')+btn('使用帮助','help','line'):groups.slice(0,3).map(function(g,i){return '<h3>'+g+'</h3><nav>'+btn(g+'查询','welcome')+btn(g+'验证','s0')+(i?btn(g+'认证','s1'):'')+'</nav>'}).join(''))+'</section></div>'}
function card(r,i){return btn('<span>'+r[1]+'</span><b>青禾示例大学</b>'+r[2]+(i<3?'　|　全日制':''),'r'+i,'card c'+r[0])}
function list(){return groups.map(function(g,k){var s='';records.forEach(function(r,i){if(r[0]===k)s+=card(r,i)});return '<div class="row"><h3>'+g+'信息 ('+(k?1:2)+')</h3>'+(k<3?btn('绑定说明','bind','link'):'')+'</div>'+s}).join('')}
function detail(i){var r=records[i];return head(groups[r[0]]+'详情',true)+'<section>'+btn('专业推荐　·　了解专业方向　›','s8','banner blue')+'<div class="card c'+r[0]+'"><span>虚构样本</span><b>林小禾</b>青禾示例大学<br>'+r[2]+'　'+r[1]+'</div><dl>'+[['档案编号','DEMO-00'+(i+1)],['类别',groups[r[0]]],['层次',r[1]],[i<3?'入学年份':'年份',r[4]],['学制',r[5]],['状态',r[3]],['用途','课堂演示，无证明效力']].map(function(a){return '<dt>'+a[0]+'</dt><dd>'+a[1]+'</dd>'}).join('')+'</dl>'+btn('查看全部档案','list','action')+'</section>'}
function page(p){
 switch(p){
 case 'home':return home();
 case 'choose':return home()+dialog(false);
 case 'menu':return home()+dialog(true);
 case 'welcome':return head('青禾档案',true)+'<div class="hero"><h2>你的高等教育学习档案</h2><div class="row">'+btn('模拟登录','login','action')+btn('注册说明','help','action outline')+'</div>'+art+'</div><section class="center"><h2>查看学籍、学历、学位信息</h2><p>选择示例学生，浏览不同阶段的学习记录。</p>'+btn('照片校对说明','s3','link')+'</section>';
 case 'login':return head('模拟登录',true)+'<section class="center"><i>禾</i><h2>青禾档案</h2><p>使用虚构学生体验完整流程</p><div class="banner">林小禾　·　示例学生<br>DEMO-001</div>'+btn('一键体验','desk','action')+btn('帮助中心','help')+btn('返回首页','home')+'</section>';
 case 'desk':return head('青禾档案')+'<section>'+btn('专业推荐　·　计算机科学与技术　›','s8','line')+'<br>'+btn(art+'<b>学生跟踪调查</b>了解问卷内容 ›','s9','banner blue')+grid([['高等教育信息','list']].concat([0,1,2,3,4,5,6,7].map(service)))+'</section>'+tabs(p);
 case 'list':return head('高等教育信息')+'<section>'+list()+'</section>'+tabs(p);
 case 'me':return head('我的')+'<section class="center"><i>禾</i>林小禾 · 示例学生'+btn('退出体验','home','action')+'</section>'+tabs(p);
 }
 if(/^r[0-4]$/.test(p))return detail(+p.slice(1));
 var n=+p.slice(1),s=/^s\d+$/.test(p)&&services[n],a=/^n[0-2]$/.test(p)&&news[n];
 return head(s||a||'使用说明')+'<section><h2>'+(s||a||'青禾校园体验指南')+'</h2><p>'+(s?notes[n]:a?articles[n]:p==='bind'?'所有示例记录均已关联，无需绑定个人信息。':'无需注册或找回密码。选择模拟登录后，点击一键体验即可浏览虚构档案。')+'</p>'+btn(a?'返回首页':s||p==='bind'?'查看示例档案':'模拟登录',a?'home':s||p==='bind'?'list':'login','action')+'</section>'+(s?tabs(p):'')
}
function render(){var p=location.hash.slice(1)||'home';app.innerHTML=page(p);window.scrollTo(0,0)}
function go(t){if(t==='back'){if(history.state&&history.state.demo){history.back()}else location.replace('#home');return}
 if(t==='next'){slide=(slide+1)%3;document.getElementById('slide').innerHTML=banner();return}
 if(location.hash!=='#'+t){history.pushState({demo:true},'', '#'+t);render()}}
app.onclick=function(e){var el=e.target;while(el&&el!==app){if(el.className==='mask'&&el===e.target)return go('back');if(el.tagName==='BUTTON')return go(el.getAttribute('data-to'));el=el.parentNode}};
window.onhashchange=render;
setInterval(function(){if(!location.hash||location.hash==='#home')go('next')},5500);
render();
