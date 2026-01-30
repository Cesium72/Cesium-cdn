const URL = "https://airedale-next-midge.ngrok-free.app";
const fetchText = async url => await (await fetch(URL + "/" + url)).text();
const fetchJSON = async url => await (await fetch(URL + "/" + url)).json();
const htmlHandle = text => text.split("&").join("&amp;").split("<").join("&lt;").split("@").join("&commat;");
const show = interface => {for(var i of document.getElementsByClassName("screen")) i.style = "display:none;"; document.getElementById(interface).style.display = "block";};
var apps = {};
var other = {
    "programming": {
        "name":"Programming",
        "html": ""
    },
    "store": {
        "name":"Store",
        "html":""
    },
    "social": {
        "name":"Social",
        "html": ""
    }
}
var session = "";
var username = "";
var color = {"content":"#00ff00","name":"Couldn't get wallpaper!"};

var nextWindow = 0;
var nextZIndex = 2;

var dragWindow = null;
var dragWindowStart = [0,0];

function error(message) {
    show("error");
    document.getElementById("errtext").textContent = message;
}

async function initApps(logMsg) {
    try {
        apps = await fetchJSON("apps/" + session);
        document.getElementById("apps").innerHTML = "";
        for(i in apps)
            document.getElementById("apps").innerHTML += `<div class="thumbnail"onclick="openApp('${i}')"><img src="${URL}/icon/${apps[i].img}"/><br/><span>${htmlHandle(apps[i].name)}</span></div>`;
        for(i in other)
            other[i].code = await fetchText("otherapp/" + i + ".html");
        if(logMsg)
            error("Apps refreshed successfully.");
    } catch {error("An error occurred. Please reload the page.");}
}

function openApp(windowName) {
    if(other[windowName] || apps[windowName]) {
        let div = document.createElement("div");
        div.className = "window";
        div.style = `left:0px;top:0px;z-index:${nextZIndex};`;
        nextZIndex++;
        div.innerHTML = `<div class="divHead"onmousedown="windowClick(${nextWindow})"><button onclick="closeApp(${nextWindow})">╳</button><button onclick="refreshApp(${nextWindow})">↻</button><button onclick="openExternally(${nextWindow})">↗</button>${other[windowName] ? "Cesium Built-in" : windowName.split("/")[0]} - ${other[windowName] ? other[windowName].name : htmlHandle(apps[windowName].name)}</div>`;
        div.id = nextWindow;
        let iframe = document.createElement("iframe");
        iframe.srcdoc = other[windowName] ? other[windowName].code.split("\\csinfo").join(`{"session":"${session}","href":"${URL}/"}`).split("\\cscolor").join(color.content) : apps[windowName].code;
        iframe.id = "frame" + nextWindow;
        iframe.className = "content";
        div.appendChild(iframe);
        document.getElementById("windows").appendChild(div);
        nextWindow++;
    }
    show("realdeal");
}

const closeApp = appId  => document.getElementById(appId).remove();
const refreshApp = appId => {let a = document.querySelector(`#frame${appId}`).srcdoc; document.querySelector(`#frame${appId}`).srcdoc = ""; document.querySelector(`#frame${appId}`).srcdoc = a};
const openExternally = appId => {let a = window.open(); a.document.write(document.getElementById("frame" + appId).srcdoc)};

function windowClick(appId) {
    document.getElementById(appId).style.zIndex = nextZIndex;
    nextZIndex++;

    dragWindow = appId;
    dragWindowStart = [window.event.clientX - parseInt(document.getElementById(appId).style.left), window.event.clientY - parseInt(document.getElementById(appId).style.top)];
    document.onmousemove = (evt) => {
        document.getElementById(dragWindow).style.left = evt.clientX - dragWindowStart[0] + "px";
        document.getElementById(dragWindow).style.top = evt.clientY - dragWindowStart[1] + "px";
    };
    document.onmouseup = () => {
        boundWindows();
        document.onmouseup = null;
        document.onmousemove = null;
    }
}

function boundWindows() {
    for(var i of document.getElementsByClassName("window")) {
        i.style.top = Math.min(Math.max(0,parseInt(i.style.top)), 0.85 * window.innerHeight) + "px";
        i.style.left = Math.min(Math.max(0,parseInt(i.style.left)), 0.85 * window.innerWidth) + "px";
    }
}

function initUninstall() {
    document.getElementById("applist").innerHTML = "";
    for(i in apps)
        document.getElementById("applist").innerHTML += `<br/><button onclick="uninstall('${i}')">${htmlHandle(apps[i].name)}</button><br/>`;
}

function uninstall(app) {
    document.getElementById("appbegone").setAttribute("onclick", `UNINSTALL("${app}");`);
    show("confirmuninstall");
}

async function UNINSTALL(app) {
    try {
        let res = await fetchText(`uninstall/${session}/${app}`);
        if(res != "success")
            return error("An Error Occurred Uninstalling.")
        initApps();
        show("settings");
    } catch {error("An Error Occurred Uninstalling.");}
}

async function signIn(type) {
    try {
        let res = await fetchText(`${type}/${encodeURIComponent(document.getElementById("username").value)}/${encodeURIComponent(document.getElementById("password").value)}`);
        if(res.length != 16) {
            document.getElementById("feedback").textContent = res;
        } else {
            session = res;
            color = await fetchJSON("color/" + encodeURIComponent(document.getElementById("username").value));
            document.getElementById("color").innerHTML = `:root {--grad:${color.content}`;
            await initApps();
            document.getElementById("login").style.display = "none";
            res = await fetchJSON("streak/" + session);
            if(res.update) {
                show("streak");
                for(i of document.getElementsByClassName("streak"))
                    i.textContent = res.len
                document.getElementById("streak+1").textContent = parseInt(res.len) + 1;
            } else show("realdeal");
            document.getElementById("csOffline").href = URL + "/csoffline/" + session;
            document.getElementById("greet").textContent = `Hello, ${document.getElementById("username").value}!`;
        }
        username = document.getElementById("username").value;
    } catch {document.getElementById("feedback").textContent = "An error occurred. Please reload the page.";}
}
document.addEventListener("visibilitychange", () => {
    if(document.hidden)
        document.getElementById("mask").style.display = "block";
});

async function initWp() {
    show("loading");
    try {
        let res = await fetchText(`colors/` + username);
        if(!res)
        return error("An Error Ocurred Retrieving your Wallpapers");
    res = JSON.parse(res);
    document.getElementById("wplist").innerHTML = "";
    for(var i of res) {
        document.getElementById("wplist").innerHTML += `<div style="cursor:pointer;"onclick="setWp('${i.key}');"><img src="icon/favicon"style="background-image:${i.content};"/><span>${i.name}</span></div>`;
    }
    show('wallpaperchange');
    } catch {
        return error("An Error Ocurred Retrieving your Wallpapers");
    }
}

async function setWp(key) {
    try {
        let res = await fetchText(`setcolor/${session}/${key}`);
        show("loading");
        if(res == "success")
            return error("Wallpaper equipped successfully!\nReload the page to see it.");
        error("Something went wrong installing the wallpaper.");
    } catch {error("Something went wrong installing the wallpaper.");}
}

async function submitIssue() {
    if(document.getElementById("problemtext").value.length > 2500)
        return alert("Problem description must be no more than 2,500 characters.");
    try {
        let res = await fetchText(`issue/${session}/${encodeURIComponent(document.getElementById("problemtext").value)}`);
        if(res != "success")
            return error("Failed to submit the issue. Please try again.");
        error("Issue submitted.");
        document.getElementById('problemtext').value = '';
    } catch {error("Failed to submit the issue. Please try again.");}
}

async function changePass() {
    try {
        let res = await fetchText(`changepass/${session}/${encodeURIComponent(document.getElementById("curpass").value)}/${encodeURIComponent(document.getElementById("newpass").value)}`);
        error(res);
    } catch {
        error("Failed to change your password. Please try again.");
    }
    document.getElementById("curpass").textContent = "";
    document.getElementById("newpass").textContent = "";
}

for (i of document.getElementsByTagName("img"))
    i.src = URL + "/" + i.getAttribute("srca");

(async () => document.getElementById("news").innerHTML = await(fetchText("news.html")))();

addEventListener("resize", boundWindows);