"use client";

import { useMemo, useState } from "react";
import {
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
      "当前版本服务端大厅服性能不太好,尚未优化完成",
    icon: DoorOpen,
    features: [
      {
        title: "多语言支持",
        description:
          "原生的支持i18n",
        details: [
          "目前仅支持中英，大部分内容尚未完成多语言功能",
          "支持根据操作系统语言使用默认语言,这可在配置文件中修改"
        ],
        done: false,
      },
      {
        title: "AutoDoc文档注释",
        description:
          "对于配置文件自动注入注释且多语言支持",
        details: [
          "尚不稳定，还有bug",
        ],
        done: false,
      },
      {
        title: "经济Api",
        description:
          "支持基于本地和数据库的经济api",
        details: [
          "尚未性能测试",
        ],
        done: false,
      },
      {
        title: "NPC",
        description:
          "原生集成NPC功能",
        details: [
          "支持创建npc、修改npc等，无需第三方插件实现NPC",
          "暂未支持npc移动，视角跟随"
        ],
        done: false,
      },
      {
        title: "侧边栏积分板公告栏",
        description:
          "常见的基础功能",
        details: [
          "支持插件驱动",
          "格式化字符串API尚未完全可用",
          "多语言支持尚未完成",
          "无显示判断逻辑"
        ],
        done: false,
      },
      {
        title: "权限管理",
        description:
          "类luckperms权限管理",
        details: [
          "无 /op 指令",
          "计划兼容本地文件与luckperms Mysql数据库",
          "计划支持行为审计"
        ],
        done: false,
      },
      {
        title: "箱子菜单",
        description:
          "常见的箱子菜单功能",
        details: [
          "支持api调用创建",
          "暂未开发完成接口，尚不稳定",
          "暂未支持动画式的箱子菜单"
        ],
        done: false,
      },
      {
        title: "只读世界",
        description:
          "同样的，我们大厅服也不应该让玩家破坏世界",
        details: [
          "只读世界,玩家不会以任何方式破坏地图",
          "实体不保存(暂未实现实体)",
          "干净的实现"
        ],
        done: false,
      },
      {
        title: "只读玩家存档",
        description:
          "我们知道大厅服是不需要存储玩家数据的(指背包与成就)",
        details: [
          "只读存档，玩家的任何操作都不会保存背包",
          "插件/经济等不涉及玩家背包和成就的除外"
        ],
        done: true,
      },
      {
        title: "方块更新",
        description:
          "大厅服常见下，我们大部分的方块其实都不需要更新交互的，这些交互浪费了我们的性能，同时也对服务器造成了隐患（例如合成了个不应该有的东西）",
        details: [
          "不会与插件冲突,除非插件声明兼容方块更新选项",
          "暂未实现方块更新,怎么实现禁用方块更新。"
        ],
        done: false,
      },
      {
        title: "代理端支持",
        description:
          "有大厅服必然有群组服",
        details: [
          "兼容velocity/bungeecord的跨服传送api",
          "支持获取子服数",
          "暂未支持其他api"
        ],
        done: false,
      },
      {
        title: "聊天加密支持",
        description:
          "原版mc功能",
        details: [
          "未测试群组服情况下的加密聊天"
        ],
        done: false,
      },
      {
        title: "BossBar 公告",
        description:
          "通常服务器顶部的boss血条我们会显示内容信息",
        details: [
          "未测试"
        ],
        done: false,
      },
      {
        title: "光照渲染",
        description:
          "大厅服常见下，我们对光照是尽可能的能节约就节约的，省cpu就行",
        details: [
          "支持固定设置世界全局光照等级",
          "支持GPU光照渲染(需选择GPU构建版本)",
          "暂未完成性能优化,目前版本性能表现极差"
        ],
        done: false,
      },
      {
        title: "区块生成",
        description:
          "虽然大厅服用不到，但纯虚空还得要的把",
        details: [
          "支持超平坦地形",
          "暂未测试多世界支持",
          "暂未完成主世界地形生成器",
          "暂未完成其他维度",
          "暂未开始实现副本管理适配"
        ],
        done: false,
      },
      {
        title: "正版验证",
        description:
          "MC对外部署服务器时，eula协议有要求启用正版验证功能",
        details: [
          "支持原版正版验证进服，支持皮肤",
          "暂未测试群组服情况下的正版验证",
          "暂未支持自定义认证服务器"
        ],
        done: false,
      },
      {
        title: "友好的文档",
        description:
          "一个新的服务端，没有文档也和Paper等主流服务端相比文档相差太大，会使得腐竹、管理员以及开发者上手困难",
        details: [
          "AutoDoc自动配置文档生成,可在不打开文档站的情况下知道这个值的作用",
          "开发阶段代码和文档都不稳定，部分文档对于开发者和腐竹都很难阅读",
          "内嵌部分还没完成或有bug的文档小工具"
        ],
        done: false,
      },
    ],
  },
  {
    title: "小游戏服",
    description:
      "暂未开始",
    icon: Joystick,
    features: [],
  },
  {
    title: "生存服",
    description:
      "暂未开始",
    icon: Tree,
    features: [],
  }
];

const enStages: RoadmapStage[] = [
  {
    title: "Lobby Server",
    description:
      "Current server performance for lobby scenarios is still not ideal, and optimization is not finished yet.",
    icon: DoorOpen,
    features: [
      {
        title: "Multi-language Support",
        description:
          "Native i18n support is available.",
        details: [
          "Currently only Chinese and English are supported, and many parts are still not fully localized.",
          "Default language can follow the operating system locale and can be changed in config.",
        ],
        done: false,
      },
      {
        title: "AutoDoc Config Annotations",
        description:
          "Auto-injects configuration annotations with multi-language support.",
        details: [
          "Still unstable and has known bugs.",
        ],
        done: false,
      },
      {
        title: "Economy API",
        description:
          "Supports economy APIs backed by local storage and databases.",
        details: [
          "Performance testing has not been completed yet.",
        ],
        done: false,
      },
      {
        title: "NPC",
        description:
          "NPC functionality is integrated natively.",
        details: [
          "Supports creating and editing NPCs without third-party plugins.",
          "NPC movement and look-at tracking are not supported yet.",
        ],
        done: false,
      },
      {
        title: "Sidebar Scoreboard",
        description:
          "Common baseline sidebar/scoreboard capability.",
        details: [
          "Plugin-driven content is supported.",
          "Formatted string APIs are not fully available yet.",
          "Multi-language support is not finished.",
          "No display-condition logic yet.",
        ],
        done: false,
      },
      {
        title: "Permission Management",
        description:
          "LuckPerms-like permission management model.",
        details: [
          "No `/op` command.",
          "Planned compatibility with local file storage and LuckPerms MySQL.",
          "Behavior audit support is planned.",
        ],
        done: false,
      },
      {
        title: "Chest Menus",
        description:
          "Common chest-menu functionality.",
        details: [
          "API-based creation is supported.",
          "Interfaces are still under development and unstable.",
          "Animated chest menus are not supported yet.",
        ],
        done: false,
      },
      {
        title: "Read-only World",
        description:
          "Players should not be able to damage lobby worlds.",
        details: [
          "Read-only world: players cannot break or modify map content by normal means.",
          "Entities are not persisted (entity system is still incomplete).",
          "Goal is a clean and safe baseline.",
        ],
        done: false,
      },
      {
        title: "Read-only Player Data",
        description:
          "Lobby servers usually do not need persistent player inventory/achievement data.",
        details: [
          "Read-only player data: player actions do not persist inventory changes.",
          "Plugin/economy features that do not depend on inventory/achievements are exceptions.",
        ],
        done: true,
      },
      {
        title: "Block Updates",
        description:
          "In typical lobby setups, most block interactions are unnecessary and can hurt performance or create security risks.",
        details: [
          "Should not conflict with plugins unless a plugin explicitly requires block-update compatibility.",
          "Block-update disable/strategy is not fully implemented yet.",
        ],
        done: false,
      },
      {
        title: "Proxy Support",
        description:
          "Lobby servers usually run in a grouped/proxy architecture.",
        details: [
          "Compatible with Velocity/BungeeCord cross-server transfer APIs.",
          "Supports querying backend server counts.",
          "Other proxy APIs are not supported yet.",
        ],
        done: false,
      },
      {
        title: "Encrypted Chat",
        description:
          "Vanilla Minecraft capability.",
        details: [
          "Encrypted chat under proxy/grouped scenarios has not been tested.",
        ],
        done: false,
      },
      {
        title: "BossBar Announcements",
        description:
          "Server-top BossBar is commonly used for announcement display.",
        details: [
          "Not fully tested yet.",
        ],
        done: false,
      },
      {
        title: "Lighting Rendering",
        description:
          "For lobby servers, lighting should prioritize CPU savings when possible.",
        details: [
          "Supports fixed global world light levels.",
          "Supports GPU-based lighting rendering (requires GPU-enabled build).",
          "Performance optimization is not finished; current performance is still poor.",
        ],
        done: false,
      },
      {
        title: "Chunk Generation",
        description:
          "Even if lobbies do not heavily depend on terrain, a basic void/superflat world path is still needed.",
        details: [
          "Supports superflat terrain.",
          "Multi-world support has not been fully tested.",
          "Overworld terrain generator is not finished.",
          "Other dimensions are not finished.",
          "Instance management adaptation has not started.",
        ],
        done: false,
      },
      {
        title: "Online-mode Authentication",
        description:
          "External deployment should support official authentication per Minecraft operational requirements.",
        details: [
          "Supports vanilla online-mode login and skins.",
          "Online-mode behavior under proxy/grouped topology is not fully tested.",
          "Custom authentication servers are not supported yet.",
        ],
        done: false,
      },
      {
        title: "Accessible Documentation",
        description:
          "A new server project needs strong docs; otherwise onboarding is significantly harder than mainstream server ecosystems.",
        details: [
          "AutoDoc can generate config documentation so users can understand config fields without always opening the docs site.",
          "During active development, code and docs are both unstable; parts are still hard to read for operators and developers.",
          "Some embedded docs tools are unfinished or still have bugs.",
        ],
        done: false,
      },
    ],
  },
  {
    title: "Mini-game Server",
    description:
      "Not started yet.",
    icon: Joystick,
    features: [],
  },
  {
    title: "Survival Server",
    description:
      "Not started yet.",
    icon: Tree,
    features: [],
  },
];
const roadmapContent: Record<DocsLocale, RoadmapPage> = {
  "zh-CN": {
    title: "阶段目标",
    copy: "根据qexed/Qexed@f57af391ad79823aac42b78399cefdc381ed31fc编写。实线表示源码中已闭环，虚线表示未完成或仅部分实现。",
    doneLabel: "已完成",
    pendingLabel: "未完成 / 部分实现",
    stages: zhStages,
  },
  en: {
    title: "Milestones",
    copy: "Feature status is calibrated against qexed/Qexed@f57af391ad79823aac42b78399cefdc381ed31fc, covering major changes across the commit range since c5b8c2d86c1fc33bed49e70088bef16b32e303d8. Solid cards are closed in source; dashed cards are incomplete or partial.",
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

