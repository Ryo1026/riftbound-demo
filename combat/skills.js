// Stable cast IDs. Times are seconds. Infinity ends on interruption or landing.
export const skillById = {
 0:{name:'烈焰拳',cost:15,duration:.30,rule:'block',damage:21,perShot:true},
 1:{name:'昇龍焰',cost:25,duration:.48,rule:'break',damage:32,
    chase:{name:'昇龍焰・追尾',cost:10,duration:.32,damage:20}},
 2:{name:'炎突',cost:20,duration:Infinity,rule:'block',damage:25,windup:.2,interval:.2,drain:2},
 3:{name:'焚天紅蓮破',cost:60,duration:1.19,rule:'pierce',damage:78,windup:.75},
 11:{name:'炎獄連打',cost:35,duration:.91,damage:5,finisher:18,hits:5},

 4:{name:'霜輪結界',cost:40,duration:.58,windup:.24,damage:26,wardDamage:2},
 5:{name:'寒星掌',cost:18,duration:.43,windup:.16,damage:12},
 6:{name:'冰蓮破',cost:25,duration:.62,windup:.29,damage:20,shatter:36,refund:15},
 7:{name:'冰鏡遁',cost:25,duration:.38,windup:0,damage:12},
 12:{name:'絕技・凝霜俱寂',cost:70,duration:2.55,windup:.6,damage:3,hits:5,finisher:25},

 8:{name:'居合・迅雷',cost:20,duration:.63,damage:24},
 9:{name:'居合・閃雙返',cost:40,duration:1.5,damage:22,hits:2,onTrigger:true},
 13:{name:'雷鳴・昇月',cost:15,duration:.39,damage:22},
 14:{name:'雷鳴・落霞',cost:25,duration:Infinity,damage:16,shockwave:14},
 10:{name:'奧義・千雷一瞬',cost:65,duration:1.48,damage:45,charged:90}
}
export const chaseSkill=skillById[1].chase
