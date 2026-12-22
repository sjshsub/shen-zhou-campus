# 深州长江中学像素校园 · 免费部署包

多人在线像素小游戏：入场填姓名/性别/届别选发型，穿校服在大门出生，
摇杆或键盘逛校园，所有在线玩家在同一世界实时可见、全校聊天、
大门留言墙永久留言。

**双链接方案（全免费、不用备案、不用绑卡）**

| | 放什么 | 免费域名 | 说明 |
|---|---|---|---|
| 首选 | Netlify 静态前端 + Render WebSocket 后端 + Turso 留言数据库 | `*.netlify.app` + `*.onrender.com` | 目前实测国内大多可直连；Render 15 分钟无人休眠，首位玩家等约 1 分钟唤醒（页面有提示） |
| 备选镜像 | Cloudflare Pages + Durable Objects | `*.pages.dev` | 功能同等、额度宽裕，但国内时通时慢，当备胎 |

> 免费域名在国内的可达性会随时间/运营商变化，**不能保证永远直连**，
> 所以做两个链接互备，哪个能打开用哪个。额度用完只是停服到下个周期，
> 不绑卡就不会扣费。

## 文件结构

```
public/            前端（Netlify 发布这个目录；Render/Cloudflare 也同源托管它）
  index.html  style.css  game.js  map-data.js（地图数据，前后端共用）
  config.js        ★ 后端地址在这里改
server/server.js   Node WebSocket 服务端（Render 跑这个）
render.yaml        Render Blueprint 配置
netlify.toml       Netlify 配置
cloudflare/        Cloudflare 镜像：_worker.js（Durable Objects）+ wrangler.toml
tests/smoke.mjs    本地冒烟测试（双客户端）
```

## 本地先跑起来看看（可选）

需要电脑装 Node.js 18+。在项目根目录：

```bash
npm install
npm start          # 打开 http://localhost:3000
npm test           # 双客户端冒烟测试，应全部 PASS
```

本地不配 Turso 时留言存 `server/data/notes.json`，仅供本地测试。

---

## 第 0 步：注册 GitHub 账号

后面三个平台都用 GitHub 登录。打开 https://github.com 注册（需要邮箱）。
注册这一步只能你自己来，密码不要告诉任何人。

## 第 1 步：把代码推到 GitHub

在 GitHub 点右上角 **+ → New repository**，名字填 `shen-zhou-campus`，
选 **Public**（免费平台连接公开仓库最省事；代码里没有任何密钥），点 Create。

然后二选一上传代码：

- **有电脑会用命令行**：在项目目录执行
  ```bash
  git init && git add . && git commit -m "像素校园"
  git branch -M main
  git remote add origin https://github.com/你的用户名/shen-zhou-campus.git
  git push -u origin main
  ```
- **不会命令行**：在仓库页面点 **uploading an existing file**，
  把项目里的文件拖进去上传（不要传 `node_modules` 文件夹，太大了也没用）。

## 第 2 步：Turso 建留言数据库（免费）

1. 打开 https://turso.tech ，用 GitHub 登录。
2. 在控制台创建一个数据库（Create Database 一类按钮，名字填 `campus`，
   地区选离中国近的，如新加坡/东京，以页面可选为准）。
3. 在数据库详情页找到 **URL**（形如 `libsql://campus-你的账号.turso.io`）记下来。
4. 生成访问令牌：在数据库页找 **Create Token / Tokens** 一类入口，
   创建后复制 token（只显示一次，存好，**不要发给别人、不要写进代码**）。

## 第 3 步：Render 部署后端（免费）

1. 打开 https://render.com ，用 GitHub 登录。
2. 点 **New → Blueprint**，选刚才的 `shen-zhou-campus` 仓库，
   Render 会自动读仓库里的 `render.yaml`（免费 Web Service）。
   如果 Blueprint 入口找不到，就 **New → Web Service** 手动填：
   Runtime 选 Node，Build Command 填 `npm install`，
   Start Command 填 `npm start`，Instance Type 选 **Free**。
3. 创建时/创建后在服务的 **Environment** 里加两个环境变量：
   - `TURSO_DATABASE_URL` = 第 2 步的数据库 URL
   - `TURSO_AUTH_TOKEN` = 第 2 步的 token
4. 等部署完成，记下服务地址，形如 `https://shen-zhou-campus.onrender.com`。
   浏览器打开 `这个地址/health`，看到 `{"ok":true,...}` 就说明后端活了
   （第一次打开可能要等约 1 分钟唤醒）。
   其实直接打开这个地址也能玩（后端同源托管了前端），
   但首选入口还是 Netlify 那个链接，原因见文末。

## 第 4 步：Netlify 部署前端（免费）

1. 先改后端地址：打开 `public/config.js`，把 `wsUrl` 改成你的 Render 地址，
   注意是 `wss://` 开头、结尾带 `/ws`，例如：
   ```js
   wsUrl: "wss://shen-zhou-campus.onrender.com/ws"
   ```
   改完把这个文件更新到 GitHub（网页上点文件 → 编辑 → Commit 即可）。
2. 打开 https://www.netlify.com ，用 GitHub 登录。
3. **Add new site → Import an existing project**，选 GitHub 仓库；
   构建设置一般会自动读 `netlify.toml`（发布目录 `public`），确认后 Deploy。
   （不想连 GitHub 也可以拖拽部署：Netlify 首页有拖拽上传区域，
   把 `public` 文件夹拖进去；但以后改代码要重新拖，连仓库更方便。）
4. 部署完成得到 `https://xxx.netlify.app` 链接——**这就是首选链接**，
   发给同学。站点名字可以在 Site settings 里改成好记的。

## 第 5 步：Cloudflare 备选镜像（免费，可后做）

1. 打开 https://dash.cloudflare.com 注册/登录（邮箱即可，不绑卡选 Free 计划）。
2. 镜像版用命令行部署最稳：电脑装 Node 后，在项目根目录执行
   ```bash
   cp cloudflare/_worker.js public/_worker.js
   npx wrangler login
   npx wrangler pages deploy public --config cloudflare/wrangler.toml
   ```
   首次部署会问项目名，填 `shen-zhou-campus`。
   Durable Objects 绑定和迁移已写在 `cloudflare/wrangler.toml` 里；
   如果命令报错或控制台提示不同，以 Cloudflare 官方文档/报错提示为准调整。
3. 得到 `https://shen-zhou-campus.pages.dev` 一类链接——**备选链接**。
   镜像版前端与主版本同一套 `public/`，但 `config.js` 的 `wsUrl`
   要留空（同源连接）。如果主版本已经把 wsUrl 改成了 Render 地址，
   镜像部署前先临时改回 `""`，部署完再改回去；或者给镜像单独复制一份
   `public` 目录改。镜像版留言存在 Cloudflare 自己的存储里，
   与首选链接的留言墙**不互通**（两个世界各自独立，这是双链接的取舍）。

## 第 6 步：上线实测清单（重要）

免费域名国内可达性没有河北本地数据，上线后务必实测：

- [ ] 自己关掉加速器，用手机流量打开首选链接，能进、能走、能聊天
- [ ] 找移动、联通、电信的同学各一个，不挂加速器试两个链接
- [ ] 在微信里点开链接试一次（微信内置浏览器可能拦截，必要时提示同学
      用浏览器打开）
- [ ] 两个人同时在线，能看到彼此移动；走到留言墙边留言，刷新后还在
- [ ] 隔 20 分钟没人玩后再打开，确认唤醒提示正常、约 1 分钟能连上
- [ ] 哪个运营商打不开首选，就让他们用备选链接

## 已知限制

- Render 免费层：15 分钟无人休眠、冷启动约 1 分钟；带宽 5GB/月，
  本包位置同步已节流到约 5Hz 只发增量，几十人正常玩够用；
  额度耗尽停服到下月，不扣费（前提：不绑卡）。
- Netlify 免费额度耗尽当月站点暂停；Cloudflare 超限当日报错、次日恢复。
- 免费平台政策可能变化；留言数据在 Turso，可随时导出迁移。
- 聊天记录只存服务器内存（最近 50 条），重启清空；留言永久保存。
- 镜像版（Cloudflare）服务端碰撞校验简化（边界+留言墙距离），
  建筑碰撞由前端执行；主版本服务端做完整碰撞+速度校验。

## 改地图/玩法

地图布局在 `public/map-data.js`（建筑坐标、标注、留言墙位置），
改完推 GitHub，Netlify/Render 会自动重新部署；
Cloudflare 镜像需重新执行第 5 步的 deploy 命令。
