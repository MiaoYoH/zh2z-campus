# 珠海二中 · 校园漫游

双击 `index.html` 即可试玩，Windows 也可以双击 `start.cmd`。请用支持 WebGL 2 的现代浏览器打开。打包的 HTML 内含渲染库、地图和游戏代码，离线也能使用。

这是以珠海市第二中学人民东路校区为原型的单人室外漫游。开场在孔子德广场，面向白石孔子像和卷轴铭牌。向东是弧形办公楼，穿过架空层可以走到教学区。用地图选择北校门，沿棕榈树之间的大路向前也能走回广场。

## 操作

| 操作 | 键盘和鼠标 |
|---|---|
| 移动 | WASD 或方向键 |
| 加速跑 | 按住 Shift 移动 |
| 跳跃 | 空格 |
| 转动视角 | 拖动画面，或按 Q 和 E 左右转向 |
| 调整镜头距离 | 鼠标滚轮 |
| 查看地图和快速前往 | M 或点击右上角小地图 |
| 返回孔子德广场 | R |
| 切换学生和奶蛙 | C 或点击左上角角色按钮 |
| 日景和夜景 | N |
| 切换全屏 | F |

触屏模式下用左下角摇杆移动，推到外圈奔跑。上滑抬头，下滑低头。默认右滑向右转、左滑向左转，可在校园地图中勾选「反转触屏左右转向」。点右下角按钮跳跃。

## 地图依据和范围

奶蛙模型和基础动作改编自 [revalue-o/zh1z-campus 的 frog.js](https://github.com/revalue-o/zh1z-campus/blob/main/src/frog.js)，Copyright (c) 2026 Reeeeeconer。[MIT 许可](LICENSE-frog)随离线页面一起打包。

- [Google 地图的学校地点](https://www.google.com/maps/search/?api=1&query=珠海市第二中学)用于核实校名和地址。[卫星视图](https://www.google.com/maps/@22.27187,113.56972,18z/data=!3m1!1e3)用于目视核对西侧田径场、中部广场和东侧教学区的相对位置。地图标记与影像存在偏移。游戏没有内嵌卫星图或在线地图服务。
- 校界、道路、建筑轮廓、水面和运动场来自 [OpenStreetMap 的珠海市第二中学区域](https://www.openstreetmap.org/way/490471948)，通过 Overpass 获取。地图数据 [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，本项目的衍生地图数据 [src/campus.json](src/campus.json) 按 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。
- 楼层数缺失时采用估值。建筑立面、牌匾、校门、广场雕塑、植被、山体和部分步道为演示设计。当前开放室外和部分架空层，尚未制作楼内教室、楼梯、多人联机或球类玩法。
- 角色和场景由 Three.js 程序化生成。打包页末尾包含 Three.js 的 MIT 许可。

## 开发与检查

建议使用 Node.js 20.19 或更高版本。在项目目录执行以下命令。

```sh
npm ci
npm test
npm start
```

预览服务只监听本机，默认地址为 http://127.0.0.1:18786/ 。修改源文件后运行 `npm run build` 并刷新页面。构建会更新根目录的 `index.html`。

| 文件 | 作用 |
|---|---|
| `src/main.js` | 键鼠与触控输入、运动、跳跃、跟随镜头 |
| `src/student.js` | 角色外观和关节动画 |
| `src/layout.js` | 地点、空间索引和碰撞检测 |
| `src/buildings.js`、`ground.js`、`garden.js` | 楼宇、场地和景观 |
| `src/atlas.js` | 小地图和传送 |
| `test/routes.test.js` | 地点、连通性、跑道和碰撞回归测试 |

如需更新底图，可向 Overpass 提交以下查询，将返回的 JSON 保存为 `campus.osm`，再执行 `node scripts/import-map.mjs campus.osm`。脚本按固定的 OSM way ID 提取对象。若建筑被拆分或替换，请先核对脚本中的 ID。重新导入后应运行测试和构建，并确认手工补充的景观和落点仍然合适。

```
[out:json][timeout:20];
way(22.2704,113.5674,22.2732,113.5718);
out geom;
```

本地坐标以东经 113.569475、北纬 22.27202 为原点，单位为米，X 向东，Z 向南，Y 向上。角色朝向按从北向顺时针计算的角度记录。
