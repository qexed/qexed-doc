"use client";

import { useMemo, useState } from "react";
import {
  BoxSeam,
  CheckCircle,
  Circle,
  DoorOpen,
  Joystick,
  Tree,
  type Icon,
} from "react-bootstrap-icons";
import { DocsLocale } from "@/lib/docs";

type RoadmapFeature = {
  title: string;
  description: string;
  details: string[];
  done: boolean;
};

type RoadmapStage = {
  title: string;
  description: string;
  icon: Icon;
  features: RoadmapFeature[];
};

type RoadmapPage = {
  title: string;
  copy: string;
  doneLabel: string;
  pendingLabel: string;
  stages: RoadmapStage[];
};

const zhStages: RoadmapStage[] = [
  {
    title: "大厅服",
    description:
      "当前服务端已经具备玩家接入、世界加载、初始 Play 态、移动同步、基础命令、权限、资源包、配置下发、NPC/实体展示和计分板侧栏等大厅底座。菜单入口、跨服调度和完整大厅交互仍未在服务端闭环。",
    icon: DoorOpen,
    features: [
      {
        title: "基础握手与登录",
        description:
          "已实现状态查询、握手、协议版本校验、在线/离线登录、压缩阈值、Mojang 在线认证、加密连接和 LoginSuccess。",
        details: [
          "connection.rs 已处理 status、handshake、login、协议版本错误、断开信息和登录阶段压缩配置。",
          "auth.rs 已接入 Mojang online auth 与 encrypted connection；配置仍允许 offline 模式。",
          "play.rs 已在 Play 态维护 KeepAlive 请求与响应校验，超时或不匹配会断开连接。",
        ],
        done: true,
      },
      {
        title: "配置文件加载",
        description:
          "已实现本地配置读取和服务端运行参数，覆盖世界、只读模式、生成器、游戏模式、出生点保护、光照、GPU 光照、玩家数据、权限和资源包等模块。",
        details: [
          "qexed_config 的 server 配置包含 world、read_only、generator、seed、game_mode、spawn_protection、light、player_data、permissions、resource_pack、content_filter 和 player_messages。",
          "服务端启动会按配置创建世界管理器、玩家数据管理器、权限管理器、插件管理器和资源包服务。",
          "当前不是动态云端配置读取，文档站应按本地静态配置与本地 MDX 说明维护。",
        ],
        done: true,
      },
      {
        title: "世界与大厅存档加载",
        description:
          "已实现 Anvil region 区块读取、缺失区块生成 fallback、区块网络包构建、初始区块发送和光照数据。它可支撑大厅地图加载，但还没有专门的大厅模板管理能力。",
        details: [
          "world/mod.rs 已支持 Anvil region 读取/写入、区块到网络包转换、BlockUpdate、LightUpdate、静态/动态/固定光照和可选 GPU 光照。",
          "generator.rs 已实现 vanilla flat、vanilla noise、biome、structure、vegetation 等生成逻辑，缺失区块不会直接变成空世界。",
          "play.rs 会在玩家进入后发送出生点、视距中心、ChunkBatchStart/Finished 和玩家周围区块。",
        ],
        done: true,
      },
      {
        title: "玩家出生与会话状态",
        description:
          "已实现从登录成功进入 Play 态所需的核心包发送和在线玩家注册，包括位置、能力、背包、玩家列表、命令、世界边界、时间、出生点、生命、视距和模拟距离。",
        details: [
          "play.rs 已发送 Login、PlayerAbilities、Inventory、PlayerInfo、Commands、Border、Time、Spawn、Health、ViewDistance、SimulationDistance 和 Position。",
          "players.rs 已管理在线玩家、加入/离开广播、玩家生成包、移动广播、装备和方块变化广播。",
          "player_data.rs 已加载并保存玩家位置、维度、hotbar/equipment 和 qexed payload；不是完整原版玩家状态全集。",
        ],
        done: true,
      },
      {
        title: "玩家移动同步",
        description:
          "已处理服务端侧玩家坐标更新、视距中心更新、按移动加载新区块、延迟卸载旧区块，并向其他玩家广播移动。严格反作弊和完整碰撞仍未完成。",
        details: [
          "play.rs 已处理 MovePlayerPos、MovePlayerPosRot、MovePlayerRot 和 MovePlayerStatusOnly。",
          "移动后会更新玩家位置、广播玩家移动，并根据新 chunk center 发送或卸载区块。",
          "目前可确认的是同步和区块追踪；速度检测、碰撞求解、越界回滚等大厅级移动约束仍是未完成项。",
        ],
        done: true,
      },
      {
        title: "基础命令系统",
        description:
          "已实现最小命令树和权限过滤，目前内置 help 与 list。spawn、server、lobby、维护切换、跨服等大厅命令尚未实现。",
        details: [
          "commands.rs 生成客户端命令树，当前命令为 help 和 list。",
          "命令树可按 PermissionManager 过滤，权限节点为 qexed.command.help 与 qexed.command.list。",
          "该项标为完成仅代表最小命令底座已闭环，不代表大厅运营命令集合已经完整。",
        ],
        done: true,
      },
      {
        title: "权限系统与命令控制",
        description:
          "已实现本地权限与 LuckPerms MySQL 读取，支持 group、wildcard、default group 和命令权限检查。登录白名单/黑名单未在当前源码中确认。",
        details: [
          "permissions.rs 已支持本地权限文件、LuckPerms MySQL、用户组继承、通配符节点和最后写入优先解析。",
          "play.rs 的世界编辑判断已结合 read_only、game_mode 和 spawn_protection。",
          "当前路线图不把白名单标成已完成；该卡片只覆盖源码中可确认的权限与命令控制。",
        ],
        done: true,
      },
      {
        title: "资源包与客户端提示",
        description:
          "已支持 URL、对象存储和本地资源包，本地资源包可通过内置 HTTP 服务下载，并在配置阶段下发资源包信息。",
        details: [
          "resource_pack.rs 已处理 URL/ObjectStorage/Local 模式、SHA1、下载地址和本地 HTTP 服务。",
          "connection.rs 已在配置阶段下发 resource pack，并处理 required 语义。",
          "资源包失败后的高级大厅降级策略、菜单替代路径和运营提示仍需要继续补齐。",
        ],
        done: true,
      },
      {
        title: "配置阶段数据同步",
        description:
          "已实现 Minecraft 配置阶段所需的 brand、feature flags、known packs、registry data、tags、code of conduct、resource pack 和 finish configuration。",
        details: [
          "connection.rs 已按配置阶段发送客户端进入 Play 前需要的多个协议包。",
          "registry_sync.rs 已加载 known packs、registry data 和 tags，并包含 vanilla core pack 优化路径。",
          "这属于协议与注册表底座，不等同于完整模组服注册表兼容。",
        ],
        done: true,
      },
      {
        title: "碰撞与交互限制",
        description:
          "部分实现。服务端已能限制只读世界、游戏模式和出生点保护，也能处理部分物品使用；但完整碰撞、按钮/压力板/门、交互白名单和客户端回滚仍未闭环。",
        details: [
          "can_modify_world 已基于 read_only、game_mode 和 spawn_protection 判断能否修改世界。",
          "play.rs 已接收 UseItemOn、UseItem、SetCreativeModeSlot 和 PickItemFromBlock。",
          "当前方块放置主要围绕 creative hotbar 和 stone 映射，未覆盖完整方块交互与碰撞规则。",
        ],
        done: false,
      },
      {
        title: "NPC 展示与交互",
        description:
          "部分实现。服务端已支持从配置生成 NPC、普通实体和悬浮文字，并在玩家进入 Play 后下发对应生成包；点击事件路由和 NPC 行为系统仍未完成。",
        details: [
          "entities/manager.rs 会读取 server.entities，并支持 npc、entity、hologram 三类配置实体。",
          "entities/packets.rs 会为 NPC 发送 PlayerInfo 与 player entity 生成包，为普通实体和悬浮文字发送 AddEntity。",
          "NPC 绑定菜单、公告、队列或跨服动作仍应作为大厅阶段后续目标。",
        ],
        done: false,
      },
      {
        title: "菜单与入口 UI",
        description:
          "未完成。当前服务端尚未实现虚拟箱子菜单、槽位点击路由、入口状态展示或基于物品的大厅导航。",
        details: [
          "inventory.rs 已有 hotbar/equipment、creative slot、pick block 和 held slot 的基础状态。",
          "未确认容器窗口、菜单分页、返回按钮、入口禁用态和点击防重等大厅 UI 能力。",
          "后续需要把菜单项与权限、维护状态、后端健康检查和跨服入口打通。",
        ],
        done: false,
      },
      {
        title: "跨服连接调度",
        description:
          "部分实现。服务端已支持 BungeeCord 与 Velocity 的代理转发登录信息解析，但后端服务器注册、健康检查、玩家转移和失败回退仍未实现。",
        details: [
          "proxy_forwarding.rs 已实现 BungeeCord forwarded host 解析和 Velocity HMAC 校验。",
          "connection/login.rs 会按配置的 forwarding mode 接收代理侧玩家资料。",
          "大厅到小游戏服、生存服、模组服的调度仍属于后续阶段能力。",
        ],
        done: false,
      },
      {
        title: "大厅状态广播",
        description:
          "部分实现。服务端已支持 status ping、MOTD、玩家加入/离开消息、聊天、Tab 同步和配置驱动的侧边栏计分板；但后端状态、队列、公告轮播和 BossBar 未闭环。",
        details: [
          "connection.rs 已支持状态查询，players.rs 和 play.rs 已处理加入/离开与基础聊天路径。",
          "play/scoreboard.rs 会按 server.scoreboard 配置发送 objective、display slot 和 score 行。",
          "后续仍需要周期刷新后端人数、维护状态、队列长度和入口可用性。",
        ],
        done: false,
      },
      {
        title: "观测、日志与故障恢复",
        description:
          "部分实现。源码中已有大量日志、耗时阈值和错误上下文，但完整指标、健康检查、自动降级和故障恢复策略尚未形成产品能力。",
        details: [
          "连接、区块加载、玩家数据、权限和插件加载路径都有日志与 anyhow context。",
          "play.rs 已有区块发送、KeepAlive、移动和操作相关调试日志。",
          "还未确认在线指标、主循环指标、后端健康快照、自动隐藏入口或异常房间恢复。",
        ],
        done: false,
      },
    ],
  },
  {
    title: "小游戏服",
    description:
      "当前服务端没有房间制小游戏框架。已有插件事件、世界加载、玩家移动、聊天和基础物品能力可以作为后续底座，但不能把它们写成小游戏服已完成。",
    icon: Joystick,
    features: [
      {
        title: "房间生命周期",
        description:
          "未完成。当前没有房间创建、等待、倒计时、运行、结算、释放资源的状态机。",
        details: [
          "服务端当前以在线玩家和世界区块为核心，没有 room id 或 arena lifecycle。",
          "插件系统可收到 PlayerJoin、PlayerLeave、ChunkLoad、ChunkUnload 等事件，但不是房间状态机。",
          "后续需要明确加入、退出、死亡、重连、超时回收和异常关闭的状态边界。",
        ],
        done: false,
      },
      {
        title: "匹配与加入队列",
        description:
          "未完成。当前没有按玩法、地图、人数、队伍或权限条件分配房间的队列系统。",
        details: [
          "commands.rs 当前只有 help/list，尚无 join、queue、leave、game 等小游戏入口命令。",
          "大厅菜单和 NPC 入口也未实现，因此还没有玩家进入匹配的正式路径。",
          "后续需要把队列状态同步到大厅 UI、ActionBar、计分板或聊天提示。",
        ],
        done: false,
      },
      {
        title: "局内状态同步",
        description:
          "部分底座存在。移动、聊天、基础玩家同步和配置驱动侧边栏已存在，但没有队伍、倒计时、目标进度、旁观和胜负条件等对局状态。",
        details: [
          "play.rs 已能同步玩家位置和基础聊天，不代表小游戏规则状态已实现。",
          "play/scoreboard.rs 只支持全局配置侧边栏，不是 per-room scoreboard 或动态对局状态系统。",
          "胜负判断和得分事件仍需要服务端权威规则层。",
        ],
        done: false,
      },
      {
        title: "小游戏基础玩法能力",
        description:
          "未完成。小游戏服需要场地配置、队伍、出生点、资源点、观战、重连和胜负结算等核心能力，当前尚未形成通用框架。",
        details: [
          "当前没有 arena config、team spawn、resource generator、spectator 或 room scoreboard 抽象。",
          "已有配置实体、掉落物、计分板和插件事件可以作为底座，但缺少房间级状态与玩法规则 API。",
          "后续需要支持不同游戏以数据配置和插件扩展组合，而不是每个玩法写死在核心。",
        ],
        done: false,
      },
      {
        title: "对局公平性与反作弊",
        description:
          "未完成。小游戏服常见需求包括移动校验、点击/攻击频率限制、地图边界、出生保护、禁用物品、断线重连窗口、旁观隔离和异常对局裁决。",
        details: [
          "当前移动同步和基础死亡流程不能替代反作弊、边界约束或对局规则裁决。",
          "需要按房间隔离速率限制、物品白名单、命令白名单、观战权限和重连资格。",
          "后续应把违规处理、日志、回放线索和管理员介入能力纳入小游戏阶段。",
        ],
        done: false,
      },
      {
        title: "地图快速重置",
        description:
          "未完成。服务端有区块读取、生成和 placed_blocks overlay，但没有用于小游戏的模板地图、差量回滚或临时世界实例管理。",
        details: [
          "world/mod.rs 有 placed_blocks overlay 和 Anvil region 能力，可作为地图变更追踪的基础。",
          "未确认对局结束后的实体清理、容器恢复、方块实体恢复和房间重新分配锁。",
          "后续需要避免每局阻塞复制完整世界目录。",
        ],
        done: false,
      },
      {
        title: "旁观与重连",
        description:
          "未完成。当前玩家离线、加入、移动广播已实现，但没有小游戏房间内的死亡旁观、重连回局或资格超时。",
        details: [
          "players.rs 已处理在线玩家加入和离开广播。",
          "player_data.rs 可保存玩家基础状态，但没有对局快照、队伍资格和旁观状态。",
          "后续需要处理所有玩家离线、部分队伍离线和最后一名玩家离开等边界。",
        ],
        done: false,
      },
      {
        title: "结算与奖励",
        description:
          "未完成。当前没有胜负排名、击杀助攻、目标完成度、奖励发放或重复结算保护。",
        details: [
          "player_data.rs 已有持久化后端，可作为未来奖励落库的一部分。",
          "尚未发现对局结果、奖励发放和重复结算保护模块。",
          "后续需要处理玩家离线后的补发、失败重试和结算展示。",
        ],
        done: false,
      },
      {
        title: "玩法脚本边界",
        description:
          "部分底座存在，但小游戏脚本边界未完成。WASM 插件已能影响挖掘速度和方块掉落，仍不足以承载完整小游戏玩法。",
        details: [
          "plugins.rs 已支持 WASM 插件加载、优先级、payload 大小限制和宿主 log API。",
          "当前事件包含 Init、PlayerJoin、PlayerLeave、ChunkLoad、ChunkUnload、ConfigReload、LanguageChange、MiningSpeed 和 BlockDrops。",
          "缺少 onTick、onDamage、onScore、onBlockInteract、onRoomStart、onRoomEnd 等玩法级事件。",
        ],
        done: false,
      },
      {
        title: "玩法内实体与投射物",
        description:
          "部分实现。服务端已有配置实体、NPC、悬浮文字和掉落物生成/拾取底座，但投射物、TNT、临时怪物和房间归属实体系统仍未完成。",
        details: [
          "entities/manager.rs 可管理配置实体和 dropped item，并会向可见玩家广播生成、移动、删除和拾取相关包。",
          "未确认投射物碰撞、命中、爆炸限制、怪物 AI 或按房间清理。",
          "后续需要把实体 tick、可见范围和数量预算绑定到房间。",
        ],
        done: false,
      },
      {
        title: "房间性能隔离",
        description:
          "未完成。当前有部分区块异步和并行控制，但没有按房间统计 tick、包量、实体数、地图重置耗时或强制关闭异常房间的机制。",
        details: [
          "play.rs 已有异步 chunk payload 构建和 chunk_load_parallelism_limit。",
          "这能改善区块加载，但不等同于小游戏房间隔离。",
          "后续需要每个房间独立预算、异常诊断和资源回收策略。",
        ],
        done: false,
      },
    ],
  },
  {
    title: "生存服",
    description:
      "当前服务端已经覆盖世界读取、区块发送、光照、生成器、玩家数据、基础移动、聊天、权限保护、方块挖掘、掉落物、基础生命/死亡和初始配方书。完整原版生存仍缺容器、完整合成执行、战斗、红石、运行时流体、天气、维度传送和完整持久化语义。",
    icon: Tree,
    features: [
      {
        title: "玩家数据持久化",
        description:
          "已实现玩家数据管理器，支持 vanilla playerdata、MongoDB 和 MySQL，能保存位置、维度、hotbar/equipment、生存生命值/饥饿值与 Qexed payload；跨服背包仍需要完整存档语义。",
        details: [
          "player_data.rs 提供 PlayerDataManager，并有 vanilla、MongoDB、MySQL 三类存储后端。",
          "可读取部分 vanilla playerdata，并写入 Qexed 自有 payload。",
          "经验、药水、统计、完整原版背包状态与跨服背包一致性仍未覆盖，后续需要统一 schema、版本迁移、并发写入保护和跨服加载规则。",
        ],
        done: true,
      },
      {
        title: "区块加载与发送",
        description:
          "已实现基于玩家位置的区块读取、生成、发送、视距中心更新和延迟卸载，可支撑基础世界可见性。",
        details: [
          "world/mod.rs 支持 Anvil region、区块网络包构建、缺失区块 fallback generator 和光照包。",
          "play.rs 会按玩家移动更新 view position，异步构建 chunk payload，并用 ChunkBatchStart/Finished 管理发送批次。",
          "多玩家共享 chunk、实体绑定、红石/流体 tick 与保存卸载协调仍不完整。",
        ],
        done: true,
      },
      {
        title: "世界生成与光照",
        description:
          "已实现较完整的基础生成和光照底座，包括 vanilla flat、vanilla noise、biome/structure/vegetation、洞穴、水体、地表特征、静态/动态/固定光照和可选 GPU 光照。",
        details: [
          "world/generator 已拆分 terrain、features、carvers、trees、aquatic 等模块，并有大量生成逻辑和测试。",
          "world/mod.rs 支持 LightUpdate、静态光照、动态光照、固定光照、fast/ray_trace 光照模式。",
          "该项覆盖世界生成与展示底座，不代表完整原版世界机制已经完成。",
        ],
        done: true,
      },
      {
        title: "基础聊天与命令",
        description:
          "已实现聊天、secure chat、ChatCommand 接收和最小 help/list 命令。完整命令生态、管理命令和生存玩法命令仍未完成。",
        details: [
          "play.rs 已处理聊天、secure chat 和 ChatCommand。",
          "commands.rs 当前只包含 help/list，并可结合权限过滤下发命令树。",
          "传送、时间、天气、游戏模式、物品、封禁、白名单等常见管理命令仍未实现。",
        ],
        done: true,
      },
      {
        title: "权限与出生点保护",
        description:
          "已实现命令权限、本地/LuckPerms 权限、通配符节点和基于只读、游戏模式、出生点保护的世界编辑限制。",
        details: [
          "permissions.rs 支持 local 与 LuckPerms MySQL 两类权限源。",
          "can_modify_world 会限制 read_only、非创造模式和 spawn protection 范围内的编辑。",
          "区域规则、世界边界、容器访问、实体伤害和危险物品策略仍未完成。",
        ],
        done: true,
      },
      {
        title: "区域保护规则",
        description:
          "未完成。需要支持可配置区域保护：既可以只保护指定区域，也可以反向配置为只有指定区域允许破坏，并按维度、权限组和动作类型控制破坏、放置、交互、容器与实体行为。",
        details: [
          "当前源码仅确认 read_only、game_mode 和 spawn_protection 的全局/出生点判断，尚无任意区域规则。",
          "后续需要 cuboid/polygon region、allow/deny 模式、优先级、权限节点、提示与回滚。",
          "区域规则应覆盖 break/place/use/container/entity damage/explosion/liquid/fire/redstone 等动作边界。",
        ],
        done: false,
      },
      {
        title: "基础传送命令",
        description:
          "未完成。生存服需要基础传送能力，包括返回出生点、管理员传送、跨维度传送和传送安全落点检查。",
        details: [
          "commands.rs 当前仍只有 help/list，play.rs 也没有完整传送命令与安全落点流程。",
          "传送需要结合区域保护、战斗状态、权限和目标区块预加载。",
          "后续应支持传送失败回退，并把可扩展的传送入口留给插件层实现。",
        ],
        done: false,
      },
      {
        title: "方块破坏与放置",
        description:
          "部分实现。服务端已接收 UseItemOn/UseItem，并支持生存/创造模式下的基础挖掘、工具速度、部分掉落、有限方块放置和 BlockUpdate；完整方块规则仍未完成。",
        details: [
          "play/mining.rs 已计算基础挖掘耗时，支持部分工具、效率、时运、精准采集和插件修正挖掘速度。",
          "play.rs 会处理开始/完成破坏、方块回滚、双格方块联动清除、掉落物生成和局部 BlockUpdate。",
          "门、床、台阶、楼梯、含水方块、雪层、藤蔓、完整掉落表和邻居更新尚未形成完整规则。",
        ],
        done: false,
      },
      {
        title: "背包与物品",
        description:
          "部分实现。hotbar、equipment、creative slot、pick block、held slot、死亡掉落和附近掉落物拾取已存在，但完整背包窗口、容器、耐久、附魔效果、跨服背包同步和事务回滚仍未完成。",
        details: [
          "inventory.rs 已处理 hotbar/equipment、SetCreativeModeSlot、PickItemFromBlock、held slot 和 droppable item 清理。",
          "entities/manager.rs 与 play/drops.rs 支持 dropped item 生成、拾取范围判断和拾取后背包同步。",
          "箱子、熔炉、工作台、铁砧、拖拽、快捷键交换、跨服背包冲突解决和服务端事务确认仍未完成。",
        ],
        done: false,
      },
      {
        title: "经济、商店与交易事务",
        description:
          "未完成。生存服需要经济账户、商店库存、玩家交易、离线结算和货币变更流水，但这些应作为稳定的数据模型与事务边界，而不是写死具体玩法插件。",
        details: [
          "当前源码未确认经济账户、余额、订单、玩家交易或商店数据模型。",
          "后续需要余额变更幂等、交易锁、库存扣减、失败回滚、离线结算和跨服一致性。",
          "所有经济与交易动作都应产生可查询流水，并能被权限、审计和风控系统复用。",
        ],
        done: false,
      },
      {
        title: "成就与统计",
        description:
          "未完成。需要服务端级事件统计、成就进度持久化、跨服累计和奖励发放边界，为生存服与小游戏服提供统一进度数据。",
        details: [
          "当前源码未确认玩家统计、成就进度、奖励发放或跨服累计模型。",
          "后续需要把挖掘、击杀、移动、交互、交易和在线时长等事件收敛为稳定统计事件。",
          "奖励发放应具备幂等保护和失败重试，展示层可由插件或前端消费统计数据源。",
        ],
        done: false,
      },
      {
        title: "运营审计与风控",
        description:
          "未完成。需要记录方块、容器、交易、命令、聊天、权限变更和后台操作等结构化审计事件，用于追踪、查询、回滚和风险控制。",
        details: [
          "当前只看到基础权限与部分世界交互判断，尚无统一审计事件管线。",
          "后续需要按玩家、世界、区域、时间和动作类型查询审计记录，并支持敏感操作权限隔离。",
          "审计数据应服务于误操作恢复、违规追踪、经济风控和跨服运营排障。",
        ],
        done: false,
      },
      {
        title: "世界持久化",
        description:
          "部分实现。源码具备 Anvil region 写入函数和玩家数据保存，但运行时完整世界脏区块保存、定时保存、异常恢复和方块变化持久化仍需谨慎标注为未完成。",
        details: [
          "world/mod.rs 存在 write_region_chunk 等 region 写入能力。",
          "当前普通方块放置主要进入内存 overlay，未确认完整落盘策略。",
          "世界元数据、时间、天气、游戏规则、维度状态和异常恢复还不是完整生存持久化。",
        ],
        done: false,
      },
      {
        title: "实体系统",
        description:
          "部分实现。源码已有配置实体、NPC、悬浮文字和掉落物实体的生成、移动、删除与拾取底座，但怪物、投射物、骑乘、实体持久化和完整 tracking range 仍未完成。",
        details: [
          "entities/manager.rs 管理配置实体和 dropped item，entities/packets.rs 构建 AddEntity、PlayerInfo、RemoveEntities 和 TakeItemEntity 等包。",
          "掉落物可由死亡和挖掘产生，并在玩家靠近时尝试进入背包。",
          "后续需要实体与 chunk load/unload、AI、伤害、掉落和保存系统协作。",
        ],
        done: false,
      },
      {
        title: "合成与熔炉",
        description:
          "部分实现。客户端初始配方书和少量基础配方已下发，但服务端合成执行、工作台窗口、熔炉燃料、熔炼进度和经验产出仍未完成。",
        details: [
          "play/recipes.rs 会发送 UpdateRecipes、RecipeBookSettings 和 RecipeBookAdd，并包含木板、木棍、工作台、木台阶等基础配方显示。",
          "当前不是完整数据驱动 recipe loader，也未确认 PlaceRecipe 后的服务端合成事务。",
          "熔炉状态跨断线和区块卸载的保存逻辑仍待实现。",
        ],
        done: false,
      },
      {
        title: "伤害、生命与死亡",
        description:
          "部分实现。服务端已有生命值、饥饿/饱和度、摔落伤害、虚空伤害、饥饿扣血、自然恢复、死亡消息、死亡掉落和重生流程，但战斗与多数环境伤害仍未完成。",
        details: [
          "play/survival.rs 维护 SurvivalState，并处理 fall、outOfWorld、starve、自然恢复和 respawn 默认值。",
          "play.rs 会在死亡时广播死亡消息、丢弃可掉落物品，并响应 ClientCommand 的重生请求。",
          "攻击、护甲/附魔计算、击退、无敌帧、火焰、溺水、经验掉落、床和重生锚仍未完成。",
        ],
        done: false,
      },
      {
        title: "流体、红石与方块 Tick",
        description:
          "部分实现。世界生成已能生成水体、岩浆、洞穴注水和水生植被等静态内容，但运行时水/岩浆流动、红石更新、随机 tick 和计划 tick 仍未完成。",
        details: [
          "world/generator/core、carvers 和 features_aquatic 已包含水位、含水植被、湖泊、泉水和岩浆相关生成逻辑。",
          "未确认红石粉、中继器、比较器、按钮、压力板、活塞等规则。",
          "作物生长、树叶腐烂、火焰蔓延、冰雪变化等随机 tick 尚未完成。",
        ],
        done: false,
      },
      {
        title: "生物 AI 与自然生成",
        description:
          "未完成。源码未确认自然刷怪、寻路、目标选择、战斗、繁殖、掉落和 AI tick 预算。",
        details: [
          "generator.rs 可生成世界内容，但这不等同于运行时 mob spawning。",
          "未确认按维度、生物群系、亮度、难度和 mob cap 的刷怪规则。",
          "后续需要将 AI tick 与实体系统、chunk 激活范围和性能预算绑定。",
        ],
        done: false,
      },
      {
        title: "维度、天气与游戏规则",
        description:
          "部分实现。服务端已有维度标识、dimension type、时间与世界边界相关包，但 Nether/End 传送、天气、睡觉跳夜和常用 gamerule 尚未完成。",
        details: [
          "play.rs 在初始化中下发 dimension、world border、time、spawn 等基础状态。",
          "配置中已有 game_mode、spawn_protection 等运行参数。",
          "传送门、维度切换、天气循环、雷暴、keepInventory、doMobSpawning、mobGriefing 等仍未确认。",
        ],
        done: false,
      },
      {
        title: "性能与并发边界",
        description:
          "部分实现。已有最大连接数、异步 chunk payload、区块加载并行限制和部分耗时日志，但完整 tick 预算、保存批次、实体激活范围和降级策略未完成。",
        details: [
          "server.rs 使用 semaphore 控制最大连接数。",
          "play.rs 对区块 payload 构建和发送进行了异步与批次处理。",
          "还需要主循环耗时、实体数、包量、保存耗时、内存占用和红石预算等完整指标。",
        ],
        done: false,
      },
    ],
  },
  {
    title: "模组服",
    description:
      "当前源码已有 vanilla 注册表同步、资源包和 WASM 插件底座，但没有 Forge/Fabric/NeoForge 等模组协议、完整自定义内容模型或版本迁移系统。",
    icon: BoxSeam,
    features: [
      {
        title: "WASM 插件基础事件",
        description:
          "已实现 WASM 插件加载、优先级、事件派发、payload 限制、宿主日志 API，以及挖掘速度和方块掉落的插件查询钩子，可作为后续扩展机制底座。",
        details: [
          "plugins.rs 只加载 .wasm 文件，并按 priority 稳定排序。",
          "事件包含 Init、PlayerJoin、PlayerLeave、ChunkLoad、ChunkUnload、ConfigReload、LanguageChange、MiningSpeed 和 BlockDrops。",
          "当前标为完成的是插件底座，不是完整 Bukkit/Forge/Fabric 式事件生态。",
        ],
        done: true,
      },
      {
        title: "注册表与标签同步底座",
        description:
          "已实现 known packs、registry data 和 tags 的加载与配置阶段下发，可支撑 vanilla 客户端进入世界。",
        details: [
          "registry_sync.rs 已加载 known packs、registry data、tags，并包含 vanilla core pack 优化。",
          "connection.rs 会在配置阶段发送这些数据。",
          "它尚未处理模组注册表差异、mod list、依赖图或跨版本 ID 迁移。",
        ],
        done: true,
      },
      {
        title: "扩展协议支持",
        description:
          "未完成。当前未确认模组客户端的额外握手、channel registration、custom payload 协商、mod list 或 capability negotiation。",
        details: [
          "当前协议流程主要围绕 vanilla status、login、configuration 和 play。",
          "未确认 Forge/Fabric/NeoForge 兼容路径。",
          "后续需要把扩展协议隔离在独立边界，避免污染 vanilla 登录流程。",
        ],
        done: false,
      },
      {
        title: "模组资源同步",
        description:
          "部分底座存在。资源包下发已完成，但模组 blocks/items/entities/menus 的资源校验、必需 mod 校验和预加入兼容检查未完成。",
        details: [
          "resource_pack.rs 可处理 URL/ObjectStorage/Local 资源包。",
          "当前没有 mod resource manifest、client mod requirement 或资源版本协商。",
          "后续需要在玩家进入世界前报告缺失资源、哈希不一致和版本冲突。",
        ],
        done: false,
      },
      {
        title: "自定义方块与物品",
        description:
          "部分底座存在。当前仍以 vanilla 方块和物品为主，但插件已能调整挖掘速度和方块掉落；自定义 block state、item property、碰撞盒、亮度和渲染 ID 模型仍未完成。",
        details: [
          "registry data 底座不等同于可运行的自定义内容系统。",
          "plugins.rs 暴露 MiningSpeed 与 BlockDrops 查询，可作为未来自定义工具和掉落规则的扩展点。",
          "后续需要稳定 ID、保存兼容、交互行为和客户端资源一起设计。",
        ],
        done: false,
      },
      {
        title: "自定义实体",
        description:
          "未完成。当前未确认通用实体系统，更没有模组实体的 attributes、synchronized data、AI、碰撞、掉落和持久化。",
        details: [
          "玩家广播不等同于通用实体同步。",
          "未知实体、缺失客户端资源和实体协议错误需要可诊断输出。",
          "后续需先补齐 vanilla 实体系统，再扩展模组实体。",
        ],
        done: false,
      },
      {
        title: "完整插件事件与 API",
        description:
          "未完成。WASM 插件底座已存在，但玩家、世界、方块、实体、物品、网络、命令和保存相关 API 还不完整。",
        details: [
          "当前事件数量有限，缺少取消语义、同步/异步边界和可控状态修改 API。",
          "没有稳定的玩家、世界、方块、实体、物品对象 API 暴露给插件。",
          "后续需要插件异常隔离、执行预算和权限边界，避免破坏核心状态。",
        ],
        done: false,
      },
      {
        title: "数据包与扩展注册表",
        description:
          "未完成。当前 registry/tags 可下发 vanilla 所需数据，但未实现配方、战利品表、维度、属性、数据包覆盖顺序和依赖校验。",
        details: [
          "registry_sync.rs 是重要底座，但还不是 datapack 运行时。",
          "未确认 recipe、loot table、dimension、attribute 等完整加载与校验。",
          "后续需要启动期错误报告，包含文件路径、字段、期望类型和依赖关系。",
        ],
        done: false,
      },
      {
        title: "兼容性诊断",
        description:
          "未完成。当前错误上下文和日志存在，但没有面向模组协议、资源、注册表和依赖冲突的系统化诊断报告。",
        details: [
          "anyhow context 和 log 可提供基础排错信息。",
          "未确认 mod list、protocol channels、registry diff、resource hash、missing dependency 的结构化输出。",
          "后续需要同时服务控制台、人类阅读和未来管理面板。",
        ],
        done: false,
      },
      {
        title: "版本迁移与存档兼容",
        description:
          "未完成。当前没有模组内容 ID 迁移、缺失内容占位、data fixes、世界数据版本历史或升级前风险提示。",
        details: [
          "玩家数据有 Qexed payload，但不等同于模组世界数据迁移。",
          "自定义方块、实体、维度和注册表 ID 变化会影响长期存档。",
          "后续需要记录 registry version、mod version、world data version 和 migration history。",
        ],
        done: false,
      },
    ],
  },
];

const enStages: RoadmapStage[] = [
  {
    title: "Lobby Server",
    description:
      "The current server already has the lobby foundation: player entry, world loading, initial Play state, movement sync, basic commands, permissions, resource packs, configuration data, NPC/entity display, and a scoreboard sidebar. Menu entrances, transfer scheduling, and full lobby interaction are not closed yet.",
    icon: DoorOpen,
    features: [
      {
        title: "Handshake and Login",
        description:
          "Implemented: status ping, handshake, protocol version validation, online/offline login, compression threshold, Mojang online auth, encrypted connection, and LoginSuccess.",
        details: [
          "connection.rs handles status, handshake, login, protocol mismatch errors, disconnect text, and login compression.",
          "auth.rs integrates Mojang online auth and encrypted connections while config still supports offline mode.",
          "play.rs maintains Play-state KeepAlive requests and response validation, disconnecting on timeout or mismatch.",
        ],
        done: true,
      },
      {
        title: "Configuration Loading",
        description:
          "Implemented local configuration for server runtime modules, including world, read-only mode, generator, game mode, spawn protection, lighting, GPU lighting, player data, permissions, and resource packs.",
        details: [
          "qexed_config server config covers world, read_only, generator, seed, game_mode, spawn_protection, light, player_data, permissions, resource_pack, content_filter, and player_messages.",
          "Startup wires the world manager, player data manager, permission manager, plugin manager, and resource pack service from config.",
          "This site should document local static configuration and local MDX content, not dynamic cloud-side document loading.",
        ],
        done: true,
      },
      {
        title: "World and Lobby Save Loading",
        description:
          "Implemented Anvil region chunk reads, generated fallback chunks, chunk packet construction, initial chunk delivery, and lighting data. This can load a lobby map, but dedicated lobby template management is not implemented.",
        details: [
          "world/mod.rs supports Anvil region IO, chunk-to-packet conversion, BlockUpdate, LightUpdate, static/dynamic/fixed lighting, and optional GPU lighting.",
          "generator.rs implements vanilla flat, vanilla noise, biome, structure, and vegetation generation paths.",
          "play.rs sends spawn, view-position updates, ChunkBatchStart/Finished, and chunks around the player after join.",
        ],
        done: true,
      },
      {
        title: "Player Spawn and Session State",
        description:
          "Implemented core packets needed from successful login to playable state: position, abilities, inventory, player list, commands, border, time, spawn, health, view distance, and simulation distance.",
        details: [
          "play.rs sends Login, PlayerAbilities, Inventory, PlayerInfo, Commands, Border, Time, Spawn, Health, ViewDistance, SimulationDistance, and Position.",
          "players.rs manages online players, join/leave broadcasts, spawn-player packets, movement broadcasts, equipment, and block-change broadcasts.",
          "player_data.rs loads and saves position, dimension, hotbar/equipment, and Qexed payload; it is not a full vanilla player-state implementation yet.",
        ],
        done: true,
      },
      {
        title: "Player Movement Sync",
        description:
          "Implemented server-side position updates, view-position updates, chunk loading on movement, delayed chunk unloads, and movement broadcasts. Full collision and strict anti-cheat are still missing.",
        details: [
          "play.rs handles MovePlayerPos, MovePlayerPosRot, MovePlayerRot, and MovePlayerStatusOnly.",
          "Movement updates player position, broadcasts movement, and refreshes chunk subscriptions around the new chunk center.",
          "The confirmed scope is sync and chunk tracking; speed checks, collision solving, boundary rollback, and lobby-specific movement constraints remain open.",
        ],
        done: true,
      },
      {
        title: "Basic Command System",
        description:
          "Implemented a minimal command tree with permission filtering. Built-in commands are currently help and list; lobby operations such as spawn, server, lobby, maintenance, and transfer are not implemented.",
        details: [
          "commands.rs builds the client command tree for help and list.",
          "The tree can be filtered through PermissionManager using qexed.command.help and qexed.command.list.",
          "Completed here means the minimal command foundation is closed, not that the lobby operations command set is complete.",
        ],
        done: true,
      },
      {
        title: "Permissions and Command Control",
        description:
          "Implemented local permissions and LuckPerms MySQL integration, including groups, wildcard nodes, default group behavior, and command permission checks. Login whitelist or blacklist support is not confirmed in current source.",
        details: [
          "permissions.rs supports local files, LuckPerms MySQL, group inheritance, wildcard nodes, and last-write-wins resolution.",
          "play.rs world editing checks combine read_only, game_mode, and spawn_protection.",
          "This card only covers permissions and command control confirmed in source, not whitelist completion.",
        ],
        done: true,
      },
      {
        title: "Resource Packs and Client Hints",
        description:
          "Implemented URL, object-storage, and local resource packs. Local packs can be served through the built-in HTTP service and sent during configuration.",
        details: [
          "resource_pack.rs handles URL/ObjectStorage/Local modes, SHA1, download URLs, and the local HTTP service.",
          "connection.rs sends the resource pack during configuration and handles required semantics.",
          "Advanced lobby fallback, menu alternatives, and operator-facing resource-pack recovery flows still need work.",
        ],
        done: true,
      },
      {
        title: "Configuration Data Sync",
        description:
          "Implemented configuration-stage brand, feature flags, known packs, registry data, tags, code of conduct, resource pack, and finish configuration.",
        details: [
          "connection.rs sends the required configuration-stage packets before the client enters Play.",
          "registry_sync.rs loads known packs, registry data, and tags, including a vanilla core-pack optimization path.",
          "This is a protocol and registry foundation, not full modded registry compatibility.",
        ],
        done: true,
      },
      {
        title: "Collision and Interaction Rules",
        description:
          "Partially implemented. The server can restrict read-only worlds, game mode, and spawn protection, and it handles some item usage, but full collision, buttons, pressure plates, doors, interaction allowlists, and rollback are not closed.",
        details: [
          "can_modify_world checks read_only, game_mode, and spawn_protection before allowing world edits.",
          "play.rs receives UseItemOn, UseItem, SetCreativeModeSlot, and PickItemFromBlock.",
          "Current block placement mainly covers creative hotbar and a stone mapping, not full block interaction or collision rules.",
        ],
        done: false,
      },
      {
        title: "NPC Display and Interaction",
        description:
          "Partially implemented. The server can spawn configured NPCs, normal entities, and holograms, and sends their spawn packets when players enter Play. Click routing and NPC behavior are still missing.",
        details: [
          "entities/manager.rs reads server.entities and supports npc, entity, and hologram entries.",
          "entities/packets.rs sends PlayerInfo and player-entity spawn packets for NPCs, and AddEntity for normal entities and holograms.",
          "Binding NPCs to menus, announcements, queues, or transfers remains a later lobby goal.",
        ],
        done: false,
      },
      {
        title: "Menus and Entrance UI",
        description:
          "Not implemented. The current server does not provide virtual chest menus, slot-click routing, entrance state display, or item-based lobby navigation.",
        details: [
          "inventory.rs has foundational hotbar/equipment, creative slot, pick block, and held-slot state.",
          "Container windows, paginated menus, back buttons, disabled states, and click de-duplication are not confirmed.",
          "Future work needs to connect menu items to permissions, maintenance state, backend health, and transfer entrances.",
        ],
        done: false,
      },
      {
        title: "Cross-server Scheduling",
        description:
          "Partially implemented. The server can parse BungeeCord and Velocity forwarded login data, but backend registry, health checks, player transfer, and failure rollback are still missing.",
        details: [
          "proxy_forwarding.rs implements BungeeCord forwarded-host parsing and Velocity HMAC verification.",
          "connection/login.rs accepts forwarded player profiles according to the configured forwarding mode.",
          "Scheduling from lobby to mini-game, survival, or modded servers remains future work.",
        ],
        done: false,
      },
      {
        title: "Lobby Status Broadcast",
        description:
          "Partially implemented. Status ping, MOTD, join/leave messages, chat, player-list sync, and a configured sidebar scoreboard exist; backend status, queues, announcement rotation, and BossBar are not closed.",
        details: [
          "connection.rs supports status queries, while players.rs and play.rs handle join/leave and basic chat paths.",
          "play/scoreboard.rs sends objective, display slot, and score-line packets from server.scoreboard.",
          "Periodic backend counts, maintenance state, queue length, and entrance availability still need implementation.",
        ],
        done: false,
      },
      {
        title: "Observability and Recovery",
        description:
          "Partially implemented. The source has logs, duration thresholds, and error context, but complete metrics, health checks, automatic degradation, and recovery flows are not productized.",
        details: [
          "Connection, chunk loading, player data, permissions, and plugin loading include logs and anyhow context.",
          "play.rs includes debug logs for chunk sending, KeepAlive, movement, and player actions.",
          "Online metrics, tick metrics, backend health snapshots, automatic entrance hiding, and abnormal-room recovery are not confirmed.",
        ],
        done: false,
      },
    ],
  },
  {
    title: "Mini-game Server",
    description:
      "The current server does not include a room-based mini-game framework. Plugins, world loading, movement, chat, and basic item handling can become foundations, but they should not be documented as completed mini-game features.",
    icon: Joystick,
    features: [
      {
        title: "Room Lifecycle",
        description:
          "Not implemented. There is no confirmed state machine for room creation, waiting, countdown, running, settlement, and cleanup.",
        details: [
          "The server is currently organized around online players and world chunks, not room IDs or arena lifecycles.",
          "Plugins can receive PlayerJoin, PlayerLeave, ChunkLoad, ChunkUnload, and similar events, but that is not a room state machine.",
          "Future work needs explicit boundaries for join, leave, death, reconnect, timeout cleanup, and abnormal close.",
        ],
        done: false,
      },
      {
        title: "Matchmaking and Queue",
        description:
          "Not implemented. There is no queue that assigns rooms by game type, map, player count, teams, or permissions.",
        details: [
          "commands.rs currently has only help/list; join, queue, leave, or game entrance commands are missing.",
          "Lobby menus and NPC entrances are also not implemented, so there is no formal matchmaking entry path.",
          "Queue state should later be displayed through lobby UI, ActionBar, scoreboard, or chat.",
        ],
        done: false,
      },
      {
        title: "In-game State Sync",
        description:
          "Some foundation exists. Movement, chat, basic player sync, and a configured sidebar exist, but teams, countdowns, objective progress, spectating, and win conditions do not.",
        details: [
          "play.rs can synchronize movement and basic chat, but not mini-game rules.",
          "play/scoreboard.rs only supports a global configured sidebar, not per-room scoreboards or dynamic match state.",
          "Win conditions and score events still need a server-authoritative rules layer.",
        ],
        done: false,
      },
      {
        title: "Mini-game Core Gameplay",
        description:
          "Not implemented. Mini-game servers need arena config, teams, spawns, generators, spectators, reconnect, and win/loss settlement as core reusable capabilities.",
        details: [
          "Arena config, team spawn, resource generator, spectator, and room scoreboard abstractions are not present.",
          "Configured entities, dropped items, scoreboards, and plugin events can become foundations, but room-level state and gameplay APIs are missing.",
          "Future support should let games be composed from data config and plugin extensions instead of hardcoding every mode into core.",
        ],
        done: false,
      },
      {
        title: "Match Fairness and Anti-cheat",
        description:
          "Not implemented. Mini-game servers commonly need movement validation, click/attack rate limits, map boundaries, spawn protection, item bans, reconnect windows, spectator isolation, and abnormal-match adjudication.",
        details: [
          "Current movement sync and basic death flow do not replace anti-cheat, boundary constraints, or match-rule adjudication.",
          "Rate limits, item allowlists, command allowlists, spectator permissions, and reconnect eligibility need room-level isolation.",
          "Future work should include violation handling, logs, replay clues, and moderator intervention.",
        ],
        done: false,
      },
      {
        title: "Fast Map Reset",
        description:
          "Not implemented. The server has chunk IO, generation, and placed_blocks overlay, but no mini-game template maps, delta rollback, or temporary world instance management.",
        details: [
          "world/mod.rs provides placed_blocks overlay and Anvil region capabilities that could support change tracking later.",
          "Post-game entity cleanup, container restore, block-entity restore, and room reassignment locks are not confirmed.",
          "Future work should avoid blocking full-world directory copies between rounds.",
        ],
        done: false,
      },
      {
        title: "Spectating and Reconnect",
        description:
          "Not implemented. Player leave/join/movement broadcasts exist, but there is no death spectating, reconnect-to-room, or qualification timeout flow.",
        details: [
          "players.rs handles online player join and leave broadcasts.",
          "player_data.rs can persist basic player state, but not room snapshots, team eligibility, or spectating state.",
          "Future logic must handle all players offline, partial team disconnects, and the last player leaving.",
        ],
        done: false,
      },
      {
        title: "Settlement and Rewards",
        description:
          "Not implemented. There is no win/loss ranking, kills/assists, objective progress, reward payout, or duplicate-settlement protection.",
        details: [
          "player_data.rs provides storage backends that can later be used for reward persistence.",
          "Match results, reward payout, and duplicate-settlement protection modules are not confirmed.",
          "Future work must handle offline payouts, retries, and settlement display.",
        ],
        done: false,
      },
      {
        title: "Game Script Boundary",
        description:
          "A foundation exists, but the mini-game script boundary is not complete. WASM plugins can now influence mining speed and block drops, which is still not enough for full mini-game rules.",
        details: [
          "plugins.rs supports WASM plugin loading, priority, payload size limits, and a host log API.",
          "Current events are Init, PlayerJoin, PlayerLeave, ChunkLoad, ChunkUnload, ConfigReload, LanguageChange, MiningSpeed, and BlockDrops.",
          "onTick, onDamage, onScore, onBlockInteract, onRoomStart, and onRoomEnd are missing.",
        ],
        done: false,
      },
      {
        title: "Room Entities and Projectiles",
        description:
          "Partially implemented. Configured entities, NPCs, holograms, and dropped-item spawn/pickup foundations exist, but projectiles, TNT, temporary mobs, and room-owned entity systems are still missing.",
        details: [
          "entities/manager.rs manages configured entities and dropped items, broadcasting spawn, movement, removal, and pickup packets to visible players.",
          "Projectile collision, hit detection, explosion limits, mob AI, and room cleanup are not confirmed.",
          "Entity ticks, visibility range, and entity-count budgets need to be tied to rooms later.",
        ],
        done: false,
      },
      {
        title: "Room Performance Isolation",
        description:
          "Not implemented. Some chunk async and parallel controls exist, but there is no room-level tick, packet, entity, reset-time, or forced-close isolation.",
        details: [
          "play.rs has async chunk payload construction and chunk_load_parallelism_limit.",
          "That improves chunk loading but is not mini-game room isolation.",
          "Future work needs per-room budgets, diagnostics, and resource cleanup.",
        ],
        done: false,
      },
    ],
  },
  {
    title: "Survival Server",
    description:
      "The current server covers world reads, chunk delivery, lighting, generation, player data, basic movement, chat, permission protection, block mining, dropped items, basic health/death, and initial recipe-book delivery. Full vanilla survival is still missing containers, complete crafting execution, combat, redstone, runtime fluids, weather, dimension transfer, and full persistence semantics.",
    icon: Tree,
    features: [
      {
        title: "Player Data Persistence",
        description:
          "Implemented PlayerDataManager with vanilla playerdata, MongoDB, and MySQL backends, saving position, dimension, hotbar/equipment, survival health/food, and Qexed payload; cross-server inventory still needs complete persistence semantics.",
        details: [
          "player_data.rs provides PlayerDataManager and vanilla, MongoDB, and MySQL storage backends.",
          "It can read part of vanilla playerdata and write Qexed's own payload.",
          "Experience, effects, statistics, full vanilla inventory state, and cross-server inventory consistency are not covered yet; future work needs a unified schema, migrations, concurrent-write protection, and cross-server load rules.",
        ],
        done: true,
      },
      {
        title: "Chunk Loading and Delivery",
        description:
          "Implemented chunk read/generation/delivery based on player position, view-position updates, and delayed unloads, enough for basic world visibility.",
        details: [
          "world/mod.rs supports Anvil region data, chunk packet construction, generated fallback chunks, and light packets.",
          "play.rs updates view position on movement, builds chunk payloads asynchronously, and uses ChunkBatchStart/Finished.",
          "Shared multi-player chunk ownership, entity binding, redstone/fluid ticks, and save-on-unload coordination are still incomplete.",
        ],
        done: true,
      },
      {
        title: "World Generation and Lighting",
        description:
          "Implemented a strong generation and lighting foundation: vanilla flat, vanilla noise, biome/structure/vegetation, caves, water bodies, surface features, static/dynamic/fixed lighting, and optional GPU lighting.",
        details: [
          "world/generator is split into terrain, features, carvers, trees, aquatic, and related modules with extensive generation logic and tests.",
          "world/mod.rs supports LightUpdate, static lighting, dynamic lighting, fixed lighting, and fast/ray_trace modes.",
          "This covers generation and display foundations, not every vanilla world mechanic.",
        ],
        done: true,
      },
      {
        title: "Basic Chat and Commands",
        description:
          "Implemented chat, secure chat, ChatCommand receiving, and the minimal help/list command set. Full server command coverage is not complete.",
        details: [
          "play.rs handles chat, secure chat, and ChatCommand.",
          "commands.rs currently includes help/list and can filter the command tree through permissions.",
          "Teleport, time, weather, game mode, item, ban, whitelist, and common administration commands are missing.",
        ],
        done: true,
      },
      {
        title: "Permissions and Spawn Protection",
        description:
          "Implemented command permissions, local/LuckPerms permissions, wildcard nodes, and world editing restrictions based on read-only mode, game mode, and spawn protection.",
        details: [
          "permissions.rs supports local files and LuckPerms MySQL permission sources.",
          "can_modify_world restricts editing in read-only worlds, non-creative mode, and spawn protection.",
          "Region rules, world border enforcement, container access, entity damage, and dangerous-item strategies are not complete.",
        ],
        done: true,
      },
      {
        title: "Region Protection Rules",
        description:
          "Not implemented. Configurable region protection is needed: either protect only selected regions or invert the rule so only selected regions are breakable, with dimension, permission group, and action-type controls.",
        details: [
          "Current source only confirms read_only, game_mode, and spawn_protection checks; arbitrary region rules are not present.",
          "Future support needs cuboid/polygon regions, allow/deny modes, priorities, permission nodes, prompts, and rollback.",
          "Region rules should cover break, place, use, containers, entity damage, explosions, liquids, fire, and redstone boundaries.",
        ],
        done: false,
      },
      {
        title: "Basic Teleport Commands",
        description:
          "Not implemented. Survival servers need basic teleport support, including spawn return, admin teleport, cross-dimension teleport, and safe destination checks.",
        details: [
          "commands.rs still only includes help/list, and play.rs does not have a complete teleport-command or safe-destination flow.",
          "Teleporting needs to combine region protection, combat state, permissions, and target chunk preloading.",
          "Future support should include rollback on failure and leave extensible teleport entrances to plugins.",
        ],
        done: false,
      },
      {
        title: "Block Break and Place",
        description:
          "Partially implemented. The server receives UseItemOn/UseItem and supports basic Survival/Creative mining, tool speed, partial drops, limited block placement, and BlockUpdate. Full block rules are still incomplete.",
        details: [
          "play/mining.rs calculates basic break duration and supports some tools, efficiency, fortune, silk touch, and plugin mining-speed modifiers.",
          "play.rs handles start/finish destroy, block rollback, paired two-block clearing, dropped-item spawning, and local BlockUpdate.",
          "Doors, beds, slabs, stairs, waterlogged blocks, snow layers, vines, complete loot tables, and neighbor updates are not fully implemented.",
        ],
        done: false,
      },
      {
        title: "Inventory and Items",
        description:
          "Partially implemented. Hotbar, equipment, creative slot, pick block, held slot, death drops, and nearby dropped-item pickup exist, but full inventory windows, containers, durability, enchantment effects, cross-server inventory sync, and transaction rollback are missing.",
        details: [
          "inventory.rs handles hotbar/equipment, SetCreativeModeSlot, PickItemFromBlock, held slot, and droppable item draining.",
          "entities/manager.rs and play/drops.rs support dropped-item spawn, pickup reach checks, and inventory sync after pickup.",
          "Chests, furnaces, crafting tables, anvils, drag actions, hotbar swaps, cross-server inventory conflict resolution, and server transaction confirmation are not implemented.",
        ],
        done: false,
      },
      {
        title: "Economy, Shops, and Transaction Boundaries",
        description:
          "Not implemented. Survival servers need economy accounts, shop inventory, player trading, offline settlement, and currency ledgers as stable data models and transaction boundaries, not hard-coded gameplay plugins.",
        details: [
          "Current source does not confirm economy accounts, balances, orders, player trading, or shop data models.",
          "Future support needs idempotent balance changes, trade locks, inventory deduction, failure rollback, offline settlement, and cross-server consistency.",
          "Every economy and trade action should produce queryable ledgers reusable by permission, audit, and risk-control systems.",
        ],
        done: false,
      },
      {
        title: "Achievements and Statistics",
        description:
          "Not implemented. Server-level event statistics, achievement progress persistence, cross-server accumulation, and reward-delivery boundaries are needed for shared Survival and mini-game progress data.",
        details: [
          "Current source does not confirm player statistics, achievement progress, reward delivery, or cross-server accumulation models.",
          "Future support should normalize mining, kills, movement, interactions, trading, and playtime into stable statistic events.",
          "Reward delivery needs idempotency and retry protection, while plugins or frontends can consume the statistic data source for presentation.",
        ],
        done: false,
      },
      {
        title: "Operations Audit and Risk Control",
        description:
          "Not implemented. Structured audit events are needed for blocks, containers, trades, commands, chat, permission changes, and backend operations, supporting traceability, querying, rollback, and risk control.",
        details: [
          "Current source only shows basic permissions and part of world-interaction checks; there is no unified audit-event pipeline.",
          "Future support needs audit queries by player, world, region, time, and action type, plus permission isolation for sensitive operations.",
          "Audit data should support mistake recovery, violation tracing, economy risk control, and cross-server operations debugging.",
        ],
        done: false,
      },
      {
        title: "World Persistence",
        description:
          "Partially implemented. Region write functions and player data saves exist, but runtime dirty-chunk saving, scheduled saves, abnormal recovery, and persistent block-change semantics are not complete.",
        details: [
          "world/mod.rs includes region write capability such as write_region_chunk.",
          "Current ordinary block placement primarily uses in-memory overlay; full disk persistence is not confirmed.",
          "World metadata, time, weather, game rules, dimension state, and abnormal recovery are not complete survival persistence.",
        ],
        done: false,
      },
      {
        title: "Entity System",
        description:
          "Partially implemented. Configured entities, NPCs, holograms, and dropped-item spawn/move/remove/pickup foundations exist, but mobs, projectiles, riding, entity persistence, and complete tracking-range synchronization are still missing.",
        details: [
          "entities/manager.rs manages configured entities and dropped items; entities/packets.rs builds AddEntity, PlayerInfo, RemoveEntities, and TakeItemEntity packets.",
          "Dropped items can be produced by death and mining, then collected into the player's inventory when reachable.",
          "Entities must later cooperate with chunk load/unload, AI, damage, drops, and saving.",
        ],
        done: false,
      },
      {
        title: "Crafting and Furnace",
        description:
          "Partially implemented. The initial recipe book and a small set of basic recipes are sent to the client, but server-side crafting execution, crafting-table windows, furnace fuel, smelting progress, and experience output are still missing.",
        details: [
          "play/recipes.rs sends UpdateRecipes, RecipeBookSettings, and RecipeBookAdd, including basic plank, stick, crafting table, and slab displays.",
          "This is not a complete data-driven recipe loader, and server-side PlaceRecipe crafting transactions are not confirmed.",
          "Furnace state persistence across disconnects and chunk unloads still needs implementation.",
        ],
        done: false,
      },
      {
        title: "Damage, Health, and Death",
        description:
          "Partially implemented. Health, food/saturation, fall damage, void damage, starvation damage, natural regen, death messages, death drops, and respawn flow exist, but combat and most environmental damage are still missing.",
        details: [
          "play/survival.rs maintains SurvivalState and handles fall, outOfWorld, starvation, natural regen, and respawn defaults.",
          "play.rs broadcasts death messages, drops droppable items on death, and responds to ClientCommand respawn requests.",
          "Attacks, armor/enchantment calculation, knockback, invulnerability frames, fire, drowning, experience drops, beds, and respawn anchors are still missing.",
        ],
        done: false,
      },
      {
        title: "Fluids, Redstone, and Block Ticks",
        description:
          "Partially implemented. World generation can create static water/lava, flooded caves, and aquatic vegetation, but runtime water/lava flow, redstone updates, random ticks, and scheduled ticks are not complete.",
        details: [
          "world/generator/core, carvers, and features_aquatic contain water-height, aquatic vegetation, lake, spring, and lava generation logic.",
          "Redstone dust, repeaters, comparators, buttons, pressure plates, and pistons are not confirmed.",
          "Crop growth, leaf decay, fire spread, ice/snow changes, and similar random ticks are not implemented.",
        ],
        done: false,
      },
      {
        title: "Mob AI and Natural Spawning",
        description:
          "Not implemented. Natural spawning, pathfinding, target selection, combat, breeding, drops, and AI tick budgets are not confirmed.",
        details: [
          "generator.rs can generate world content, but that is not runtime mob spawning.",
          "Spawn rules by dimension, biome, light level, difficulty, and mob cap are not confirmed.",
          "AI ticks need to be tied to the entity system, chunk activation range, and performance budgets.",
        ],
        done: false,
      },
      {
        title: "Dimensions, Weather, and Game Rules",
        description:
          "Partially implemented. Dimension identifiers, dimension type, time, and world-border packets exist, but Nether/End transfer, weather, sleep-skip, and common gamerules are not complete.",
        details: [
          "play.rs sends dimension, world border, time, spawn, and related initial state.",
          "Config includes game_mode, spawn_protection, and similar runtime parameters.",
          "Portals, dimension transfer, weather cycles, thunderstorms, keepInventory, doMobSpawning, and mobGriefing are not confirmed.",
        ],
        done: false,
      },
      {
        title: "Performance and Concurrency Boundaries",
        description:
          "Partially implemented. Max connections, async chunk payloads, chunk-load parallelism limits, and some duration logs exist; full tick budgets, save batching, entity activation ranges, and degradation strategies are not complete.",
        details: [
          "server.rs uses a semaphore to enforce max connection count.",
          "play.rs uses async and batched processing for chunk payload construction and sending.",
          "Tick duration, entity count, packet volume, save duration, memory usage, and redstone budgets still need full metrics.",
        ],
        done: false,
      },
    ],
  },
  {
    title: "Modded Server",
    description:
      "The current source has vanilla registry sync, resource packs, and a WASM plugin foundation. It does not yet include Forge/Fabric/NeoForge protocol support, a full custom-content model, or version migration.",
    icon: BoxSeam,
    features: [
      {
        title: "WASM Plugin Base Events",
        description:
          "Implemented WASM plugin loading, priority, event dispatch, payload limits, host logging, plus mining-speed and block-drop query hooks as a foundation for later extensions.",
        details: [
          "plugins.rs only loads .wasm files and sorts them by priority.",
          "Events include Init, PlayerJoin, PlayerLeave, ChunkLoad, ChunkUnload, ConfigReload, LanguageChange, MiningSpeed, and BlockDrops.",
          "Completed here means the plugin foundation, not a complete Bukkit/Forge/Fabric-style event ecosystem.",
        ],
        done: true,
      },
      {
        title: "Registry and Tag Sync Foundation",
        description:
          "Implemented known packs, registry data, and tags loading plus configuration-stage delivery, enough for vanilla client entry.",
        details: [
          "registry_sync.rs loads known packs, registry data, and tags, including a vanilla core-pack optimization.",
          "connection.rs sends this data during the configuration stage.",
          "It does not yet handle modded registry diffs, mod lists, dependency graphs, or cross-version ID migration.",
        ],
        done: true,
      },
      {
        title: "Extended Protocol Support",
        description:
          "Not implemented. Extra handshakes, channel registration, custom payload negotiation, mod lists, and capability negotiation for modded clients are not confirmed.",
        details: [
          "The current protocol flow is primarily vanilla status, login, configuration, and play.",
          "Forge, Fabric, and NeoForge compatibility paths are not confirmed.",
          "Future work should isolate protocol extensions from the vanilla login flow.",
        ],
        done: false,
      },
      {
        title: "Mod Resource Sync",
        description:
          "A foundation exists through resource-pack delivery, but validation for modded blocks/items/entities/menus, required mods, and pre-join compatibility is not complete.",
        details: [
          "resource_pack.rs handles URL/ObjectStorage/Local resource packs.",
          "There is no confirmed mod resource manifest, client mod requirement, or resource version negotiation.",
          "Future checks should report missing resources, hash mismatches, and version conflicts before world entry.",
        ],
        done: false,
      },
      {
        title: "Custom Blocks and Items",
        description:
          "A foundation exists. The runtime still mostly handles vanilla blocks and items, but plugins can adjust mining speed and block drops. Custom block states, item properties, collision boxes, light, and render IDs are still missing.",
        details: [
          "Registry data foundations are not the same as a runtime custom-content system.",
          "plugins.rs exposes MiningSpeed and BlockDrops queries, which can become extension points for custom tools and drop rules.",
          "Stable IDs, save compatibility, interaction behavior, and client resources need to be designed together.",
        ],
        done: false,
      },
      {
        title: "Custom Entities",
        description:
          "Not implemented. A general entity system is not confirmed, and modded entity attributes, synchronized data, AI, collision, drops, and persistence are not implemented.",
        details: [
          "Player broadcasts are not general entity synchronization.",
          "Unknown entities, missing client resources, and entity protocol errors need diagnosable output.",
          "The vanilla entity system should be completed before extending it to modded entities.",
        ],
        done: false,
      },
      {
        title: "Complete Plugin Events and API",
        description:
          "Not implemented. The WASM plugin foundation exists, but player, world, block, entity, item, network, command, and save APIs are incomplete.",
        details: [
          "The current event set is limited and lacks cancellation semantics, sync/async boundaries, and controlled mutation APIs.",
          "Stable player, world, block, entity, and item object APIs are not exposed to plugins.",
          "Plugin exception isolation, execution budgets, and permission boundaries are still needed.",
        ],
        done: false,
      },
      {
        title: "Datapack and Extended Registries",
        description:
          "Not implemented. Current registry/tags delivery is enough for vanilla data, but recipes, loot tables, dimensions, attributes, datapack override order, and dependency validation are not complete.",
        details: [
          "registry_sync.rs is an important foundation, not a datapack runtime.",
          "Recipe, loot table, dimension, attribute, and full validation flows are not confirmed.",
          "Startup errors should later include file path, field, expected type, and dependencies.",
        ],
        done: false,
      },
      {
        title: "Compatibility Diagnostics",
        description:
          "Not implemented. Error context and logs exist, but there is no systematic diagnostic report for mod protocols, resources, registries, and dependency conflicts.",
        details: [
          "anyhow context and logs provide basic debugging information.",
          "Structured output for mod lists, protocol channels, registry diffs, resource hashes, and missing dependencies is not confirmed.",
          "Diagnostics should serve console output, human reading, and future admin panels.",
        ],
        done: false,
      },
      {
        title: "Version Migration and Save Compatibility",
        description:
          "Not implemented. Mod content ID migration, missing-content placeholders, data fixes, world data version history, and upgrade risk prompts are absent.",
        details: [
          "Player data has a Qexed payload, but that is not modded world-data migration.",
          "Custom block, entity, dimension, and registry ID changes affect long-term saves.",
          "Future work needs registry version, mod version, world data version, and migration history.",
        ],
        done: false,
      },
    ],
  },
];

const roadmapContent: Record<DocsLocale, RoadmapPage> = {
  "zh-CN": {
    title: "阶段目标",
    copy: "功能完成状态依据 qexed/Qexed@c5b8c2d86c1fc33bed49e70088bef16b32e303d8 的服务端源码校准。实线表示源码中已闭环，虚线表示未完成或仅部分实现。",
    doneLabel: "已完成",
    pendingLabel: "未完成 / 部分实现",
    stages: zhStages,
  },
  en: {
    title: "Milestones",
    copy: "Feature status is calibrated against server source qexed/Qexed@c5b8c2d86c1fc33bed49e70088bef16b32e303d8. Solid cards are closed in source; dashed cards are incomplete or partial.",
    doneLabel: "Done",
    pendingLabel: "Incomplete / Partial",
    stages: enStages,
  },
};

export default function RoadmapTimeline({ locale }: { locale: DocsLocale }) {
  const page = roadmapContent[locale];
  const [selectedIndex, setSelectedIndex] = useState(0);
  const selectedStage = page.stages[selectedIndex];
  const selectedCompletedCount = useMemo(
    () => selectedStage.features.filter((feature) => feature.done).length,
    [selectedStage],
  );

  return (
    <section className="roadmap-section">
      <div className="container">
        <div className="roadmap-header">
          <h2>{page.title}</h2>
          <p>{page.copy}</p>
        </div>
        <div className="roadmap-timeline" role="tablist" aria-label={page.title}>
          {page.stages.map((stage, index) => {
            const Icon = stage.icon;
            const isSelected = index === selectedIndex;
            const completedCount = stage.features.filter((feature) => feature.done).length;
            const isStageDone = completedCount === stage.features.length;

            return (
              <button
                type="button"
                className="roadmap-node"
                data-active={isSelected}
                data-done={isStageDone}
                role="tab"
                aria-selected={isSelected}
                aria-controls="roadmap-detail"
                key={stage.title}
                onClick={() => setSelectedIndex(index)}
              >
                <span className="roadmap-node-point">
                  <Icon size={22} />
                </span>
                <span className="roadmap-node-title">{stage.title}</span>
                <span className="roadmap-node-status">
                  {completedCount}/{stage.features.length}
                </span>
              </button>
            );
          })}
        </div>
        <div className="roadmap-detail" id="roadmap-detail" role="tabpanel">
          <div className="roadmap-detail-summary">
            <span>{selectedIndex + 1}</span>
            <div>
              <h3>{selectedStage.title}</h3>
              <p>{selectedStage.description}</p>
            </div>
            <strong>
              {selectedCompletedCount}/{selectedStage.features.length}
            </strong>
          </div>
          <div className="roadmap-feature-grid">
            {selectedStage.features.map((feature) => {
              const StatusIcon = feature.done ? CheckCircle : Circle;

              return (
                <article className="roadmap-feature" data-done={feature.done} key={feature.title}>
                  <div className="roadmap-feature-status">
                    <StatusIcon size={18} />
                    <span>{feature.done ? page.doneLabel : page.pendingLabel}</span>
                  </div>
                  <h4>{feature.title}</h4>
                  <p>{feature.description}</p>
                  <ul>
                    {feature.details.map((detail) => (
                      <li key={detail}>{detail}</li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
