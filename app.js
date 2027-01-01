(function () {
  "use strict";
  // A standalone, offline prototype. No network calls or authentication.
  var STORAGE_KEY = "academic-portfolio-demo-v2";
  var ARCHIVE_KEY = STORAGE_KEY + "-archives";
  var SESSION_KEY = STORAGE_KEY + "-session";
  var DEFAULT = {
    name:"演示同学", gender:"示例", birthDate:"2005-01-01", ethnicity:"未提供",
    school:"示例大学", major:"计算机科学与技术", degree:"本科", studyMode:"全日制",
    duration:"4 年", educationType:"高等教育（示例）", college:"示例学院",
    department:"示例系", className:"示例班", studentNumber:"DEMO-001",
    enrollmentDate:"2024-09-01", status:"在读示例", leavingDate:"2028-06-30",
    admissionPhoto:"", degreePhoto:""
  };
  var FIELDS = [
    ["name","示例姓名"],["gender","性别（示例）",["示例","男","女","未设置"]],
    ["birthDate","示例出生日期","date"],["ethnicity","民族（示例）"],
    ["school","虚构学校"],["major","示例专业"],["degree","学习层次",["专科","本科","硕士","博士"]],
    ["studyMode","学习方式"],["duration","学制"],["educationType","学历类别"],
    ["college","学院"],["department","系所"],["className","班级"],["studentNumber","示例编号"],
    ["enrollmentDate","示例入学日期","date"],["status","状态（示例）",["在读示例","休学示例","毕业示例","未设置"]],
    ["leavingDate","示例离校日期","date"]
  ];
  var DETAILS = ["ethnicity","duration","educationType","college","department","className","studentNumber","enrollmentDate","status","leavingDate"];
  var ROUTES = ["home","services","welcome","login","dashboard","education","detail","account"];
  var PRIVATE = ["dashboard","education","detail","account"];
  var PARENTS = {services:"home",welcome:"home",login:"welcome",dashboard:"home",education:"dashboard",detail:"education",account:"dashboard"};
  var CATEGORIES = ["enrollment","qualification","degree","exam"];
  var route = "home", previous = "home", category = "enrollment", requestedRoute = "dashboard";
  var session = readSession(), editAfterRoute = false;
  var state = loadState(), archives = loadArchives(), activeName = "";
  var toastTimer, priorFocus;
  if (owns(archives,state.name)) activeName = state.name;
  function el(id) { return document.getElementById(id); }
  function all(selector,callback) {
    var nodes = document.querySelectorAll(selector);
    for (var i=0;i<nodes.length;i++) callback(nodes[i],i);
  }
  function owns(obj,key) { return Object.prototype.hasOwnProperty.call(obj,key); }
  function has(arr,value) { return arr.indexOf(value)!==-1; }
  function copyState(source) {
    var result={}, keys=Object.keys(DEFAULT);
    source=source||{};
    for(var i=0;i<keys.length;i++) {
      var key=keys[i];
      result[key]=typeof source[key]==="string" ? source[key] : DEFAULT[key];
    }
    return result;
  }
  function readJSON(key,fallback) {
    try { var text=localStorage.getItem(key); return text===null ? fallback : JSON.parse(text); }
    catch(error) { return fallback; }
  }
  function writeJSON(key,value) {
    try { localStorage.setItem(key,JSON.stringify(value)); return true; }
    catch(error) { return false; }
  }
  function loadState() { return copyState(readJSON(STORAGE_KEY,null)); }
  function loadArchives() {
    var raw=readJSON(ARCHIVE_KEY,{}), result=Object.create(null);
    if(raw && typeof raw==="object" && !Array.isArray(raw)){
      Object.keys(raw).forEach(function(key){result[key]=copyState(raw[key]);});
    }
    return result;
  }
  function readSession() {
    try { return sessionStorage.getItem(SESSION_KEY)==="yes"; } catch(error){ return false; }
  }
  function setSession(value) {
    session=value;
    try { if(value) sessionStorage.setItem(SESSION_KEY,"yes"); else sessionStorage.removeItem(SESSION_KEY); } catch(error){}
  }
  function prettyDate(value) {
    if(!value) return "未设置";
    var parts=value.split("-");
    return parts.length===3 ? parts[0]+"年"+parts[1]+"月"+parts[2]+"日" : value;
  }
  function renderText(){
    all("[data-display]",function(node){
      var key=node.getAttribute("data-display");
      var value=state[key]||"未设置";
      node.textContent=node.getAttribute("data-display-date")==="true" ? prettyDate(state[key]) : value;
    });
  }
  function renderPhotos(){
    all("[data-photo-frame]",function(frame){
      var kind=frame.getAttribute("data-photo-frame"), value=state[kind+"Photo"];
      while(frame.firstChild) frame.removeChild(frame.firstChild);
      if(value && /^data:image\//i.test(value)){
        var img=document.createElement("img");img.src=value;img.alt="本地示例图片";frame.appendChild(img);
      } else { frame.textContent="示例图"; }
    });
    all("[data-clear-photo]",function(button){
      button.hidden=!state[button.getAttribute("data-clear-photo")+"Photo"];
    });
  }
  function renderInputs(){
    all("[data-input]",function(input){input.value=state[input.getAttribute("data-input")]||"";});
  }
  function renderArchives(){
    var select=el("archiveSelect");
    while(select.firstChild) select.removeChild(select.firstChild);
    select.appendChild(new Option("请选择已保存的示例",""));
    Object.keys(archives).forEach(function(name){select.appendChild(new Option(name,name));});
    select.value=activeName;
  }
  function render(){
    renderText();renderPhotos();renderInputs();renderArchives();
  }
  function storeArchive(){
    var name=state.name.trim();
    if(!name){showToast("请填写示例名称");return false;}
    var updated=Object.create(null);
    Object.keys(archives).forEach(function(key){updated[key]=archives[key];});
    var entry=copyState(state);entry.name=name;updated[name]=entry;
    if(!writeJSON(ARCHIVE_KEY,updated)){showToast("无法保存：本地存储不可用或空间不足");return false;}
    state.name=name;archives=updated;activeName=name;
    writeJSON(STORAGE_KEY,state);render();return true;
  }
  function saveState(){
    if(!writeJSON(STORAGE_KEY,state)) return false;
    if(activeName && activeName===state.name.trim()){
      var updated=Object.create(null);
      Object.keys(archives).forEach(function(key){updated[key]=archives[key];});
      updated[activeName]=copyState(state);
      if(writeJSON(ARCHIVE_KEY,updated)) archives=updated;
    }
    return true;
  }
  function showToast(message){
    var toast=el("toast");toast.textContent=message;toast.classList.add("show");
    clearTimeout(toastTimer);toastTimer=setTimeout(function(){toast.classList.remove("show");},2600);
  }
  function notice(message){
    priorFocus=document.activeElement;el("noticeText").textContent=message;
    el("notice").hidden=false;el("noticeOK").focus();
  }
  function closeNotice(){el("notice").hidden=true;if(priorFocus && priorFocus.focus)priorFocus.focus();}
  function chooseCategory(value){
    if(!has(CATEGORIES,value)) return;
    category=value;
    all("[data-tab]",function(button){
      if(button.parentNode.id==="categoryTabs"){
        var selected=button.getAttribute("data-tab")===category;
        if(selected) button.classList.add("active");else button.classList.remove("active");
        button.setAttribute("aria-pressed",String(selected));
      }
    });
    all("[data-category-panel]",function(panel){panel.hidden=panel.getAttribute("data-category-panel")!==category;});
  }
  function navigate(name,replace) {
    if(!has(ROUTES,name)) name="home";
    if(has(PRIVATE,name)&&!session){requestedRoute=name;name="welcome";}
    if(session&&(name==="welcome"||name==="login")) name="dashboard";
    if(window.location.hash==="#"+name){renderRoute();return;}
    if(replace&&window.history.replaceState){window.history.replaceState(null,"","#"+name);renderRoute();}
    else window.location.hash=name;
  }
  function renderRoute(){
    var next=window.location.hash.slice(1)||"home";
    if(!has(ROUTES,next)){navigate("home",true);return;}
    if(has(PRIVATE,next)&&!session){requestedRoute=next;navigate("welcome",true);return;}
    if(session&&(next==="welcome"||next==="login")){navigate("dashboard",true);return;}
    previous=route;route=next;
    all("[data-page]",function(page){var p=page.getAttribute("data-page");page.hidden=p!==route && !(route==="services"&&p==="home");});
    el("serviceScrim").hidden=route!=="services";
    el("back").hidden=route==="home"||route==="services";
    el("accountButton").textContent=session?"我的档案":"进入档案";
    el("bottomNav").hidden=!session || route==="services";
    all(".bottom-nav button",function(button){
      var target=button.getAttribute("data-go");
      var selected=target===route || (target==="dashboard"&&(route==="education"||route==="detail")) || (target==="home"&&route==="services");
      if(selected){button.classList.add("active");button.setAttribute("aria-current","page");}
      else{button.classList.remove("active");button.removeAttribute("aria-current");}
    });
    el("notice").hidden=true;
    chooseCategory(category);render();
    if(route==="detail"&&editAfterRoute){editAfterRoute=false;setEditor(true);}
    else if(route!=="services") window.scrollTo(0,0);
    if(route==="services")el("closeServices").focus();
  }
  function back(){
    if(route==="services"){navigate("home");return;}
    if(route==="dashboard"&&previous==="login"){navigate("home");return;}
    navigate(PARENTS[route]||"home");
  }
  function setEditor(open){
    el("editorPanel").hidden=!open;
    el("toggleEditor").setAttribute("aria-expanded",String(open));
    el("toggleEditor").textContent=open?"完成":"编辑示例";
    if(open) el("editorPanel").scrollIntoView(true);
  }
  function createFields(){
    var form=el("formFields"), detail=el("detailList");
    for(var i=0;i<FIELDS.length;i++){
      var info=FIELDS[i],key=info[0],label=document.createElement("label"),control;
      label.className="field";label.textContent=info[1];
      if(Array.isArray(info[2])){
        control=document.createElement("select");
        info[2].forEach(function(value){control.appendChild(new Option(value,value));});
      }else{
        control=document.createElement("input");control.type=info[2]||"text";
        if(control.type==="text")control.maxLength=80;
      }
      control.setAttribute("data-input",key);control.setAttribute("autocomplete","off");
      label.appendChild(control);form.appendChild(label);
    }
    DETAILS.forEach(function(key){
      var item=document.createElement("div"), term=document.createElement("dt"), desc=document.createElement("dd");
      item.className="detail-row";
      for(var i=0;i<FIELDS.length;i++) if(FIELDS[i][0]===key){term.textContent=FIELDS[i][1];break;}
      desc.setAttribute("data-display",key);
      if(key==="enrollmentDate"||key==="leavingDate")desc.setAttribute("data-display-date","true");
      item.appendChild(term);item.appendChild(desc);detail.appendChild(item);
    });
  }
  function bind(){
    all("[data-go]",function(button){
      button.addEventListener("click",function(){
        var selected=button.getAttribute("data-category");
        if(selected)chooseCategory(selected);
        navigate(button.getAttribute("data-go"));
      });
    });
    all("[data-tab]",function(button){button.addEventListener("click",function(){chooseCategory(button.getAttribute("data-tab"));});});
    all("[data-notice]",function(button){button.addEventListener("click",function(){notice(button.getAttribute("data-notice"));});});
    el("openServices").addEventListener("click",function(){navigate("services");});
    el("closeServices").addEventListener("click",function(){navigate("home");});
    el("serviceScrim").addEventListener("click",function(){navigate("home");});
    el("back").addEventListener("click",back);
    el("enterDemo").addEventListener("click",function(){
      if(!el("consent").checked){showToast("请先确认演示说明");return;}
      setSession(true);navigate(requestedRoute||"dashboard",true);requestedRoute="dashboard";
    });
    el("logout").addEventListener("click",function(){setSession(false);navigate("home",true);showToast("已退出演示");});
    el("accountEdit").addEventListener("click",function(){editAfterRoute=true;navigate("detail");});
    el("toggleEditor").addEventListener("click",function(){setEditor(el("editorPanel").hidden);});
    el("closeEditor").addEventListener("click",function(){setEditor(false);});
    el("reportButton").addEventListener("click",function(){notice("本项目没有官方验证能力，也不会生成认证报告。此按钮仅用于演示页面交互。");});
    el("closeNotice").addEventListener("click",closeNotice);el("noticeOK").addEventListener("click",closeNotice);
    el("notice").addEventListener("click",function(event){if(event.target===el("notice"))closeNotice();});
    document.addEventListener("keydown",function(event){
      if(event.keyCode===27){if(!el("notice").hidden)closeNotice();else if(route==="services")navigate("home");}
    });
    el("editorForm").addEventListener("submit",function(event){event.preventDefault();});
    all("[data-input]",function(input){
      var apply=function(){state[input.getAttribute("data-input")]=input.value;renderText();saveState();};
      input.addEventListener("input",apply);input.addEventListener("change",apply);
    });
    el("saveArchive").addEventListener("click",function(){
      var name=state.name.trim();
      if(owns(archives,name)&&name!==activeName&&!window.confirm("覆盖同名的示例档案？"))return;
      if(storeArchive())showToast("示例档案已保存");
    });
    el("archiveSelect").addEventListener("change",function(){
      var name=el("archiveSelect").value;
      if(!owns(archives,name))return;
      if(activeName&&state.name.trim()===activeName)saveState();
      activeName=name;state=copyState(archives[name]);saveState();render();showToast("已切换示例档案");
    });
    el("newArchive").addEventListener("click",function(){
      if(activeName&&state.name.trim()===activeName)saveState();
      activeName="";state=copyState(DEFAULT);state.name="新建示例";saveState();render();showToast("已新建示例");
    });
    el("resetButton").addEventListener("click",function(){
      if(!window.confirm("重置当前示例资料？已单独保存的示例不会删除。"))return;
      activeName="";state=copyState(DEFAULT);
      all("[data-photo-input]",function(input){input.value="";});
      saveState();render();showToast("当前示例已重置");
    });
    el("clearData").addEventListener("click",function(){
      if(!window.confirm("清除当前及已保存的所有演示数据？"))return;
      try{localStorage.removeItem(STORAGE_KEY);localStorage.removeItem(ARCHIVE_KEY);}catch(error){showToast("浏览器未允许清除存储");return;}
      state=copyState(DEFAULT);archives=Object.create(null);activeName="";render();showToast("已清除演示数据");
    });
    all("[data-photo-input]",function(input){
      input.addEventListener("change",function(){
        var file=input.files&&input.files[0];
        if(!file)return;
        if(file.size>1024*1024){showToast("请使用 1 MB 以内的示例图片");input.value="";return;}
        if(!/^image\//i.test(file.type)){showToast("请选择图片文件");input.value="";return;}
        var reader=new FileReader();
        reader.addEventListener("load",function(){
          var key=input.getAttribute("data-photo-input")+"Photo",old=state[key];
          state[key]=reader.result;
          if(!saveState()){state[key]=old;showToast("无法保存图片：本地存储空间不足");}
          renderPhotos();input.value="";
        });
        reader.addEventListener("error",function(){showToast("无法读取图片");input.value="";});
        reader.readAsDataURL(file);
      });
    });
    all("[data-clear-photo]",function(button){
      button.addEventListener("click",function(){
        state[button.getAttribute("data-clear-photo")+"Photo"]="";saveState();renderPhotos();
      });
    });
    window.addEventListener("hashchange",renderRoute);
  }
  createFields();bind();renderRoute();
}());
