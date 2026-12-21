import { world, system } from "@minecraft/server";

const skills = [
  "§2[포톤 샷] §a초록 에너지탄 연사",
  "§2[플라스마 빔] §a굵은 빔 & 블록 파괴",
  "§2[둠봇 소환] §a둠봇 3기 하늘에서 강림",
  "§2[시간 정지] §a반경 32칸 8초 정지"
];

const playerSkillIndex = new Map();

world.afterEvents.itemUse.subscribe((event) => {
  const player = event.source;
  const item = event.itemStack;

  // 에메랄드를 닥터둠 스킬 발동 촉매로 사용
  if (!item || item.typeId !== "minecraft:emerald") return;

  let idx = playerSkillIndex.get(player.id) ?? 0;

  // 웅크리고 사용하면 다음 스킬로 전환
  if (player.isSneaking) {
    idx = (idx + 1) % skills.length;
    playerSkillIndex.set(player.id, idx);
    player.sendMessage(`§l[닥터둠 능력 전환] ${skills[idx]}`);
    player.playSound("random.orb");
    return;
  }

  const dim = player.dimension;
  const loc = player.getHeadLocation();
  const dir = player.getViewDirection();

  // 1. 포톤 샷
  if (idx === 0) {
    player.playSound("mob.wither.shoot");
    for (let i = 1; i <= 20; i++) {
      const pos = { x: loc.x + dir.x * i, y: loc.y + dir.y * i, z: loc.z + dir.z * i };
      dim.spawnParticle("minecraft:villager_happy", pos);
      dim.spawnParticle("minecraft:totem_particle", pos);
      for (const target of dim.getEntities({ location: pos, maxDistance: 1.8, excludeNames: [player.name] })) {
        target.applyDamage(12);
        target.setOnFire(4);
      }
    }
  }
  // 2. 플라스마 빔
  else if (idx === 1) {
    player.playSound("mob.warden.sonic_boom");
    for (let i = 2; i <= 25; i++) {
      const pos = { x: loc.x + dir.x * i, y: loc.y + dir.y * i, z: loc.z + dir.z * i };
      dim.spawnParticle("minecraft:sonic_explosion", pos);
      dim.spawnParticle("minecraft:totem_particle", pos);
      dim.runCommand(`fill ${Math.floor(pos.x)-1} ${Math.floor(pos.y)-1} ${Math.floor(pos.z)-1} ${Math.floor(pos.x)+1} ${Math.floor(pos.y)+1} ${Math.floor(pos.z)+1} air destroy`);
      for (const target of dim.getEntities({ location: pos, maxDistance: 2.5, excludeNames: [player.name] })) {
        target.applyDamage(20);
      }
    }
  }
  // 3. 둠봇 소환
  else if (idx === 2) {
    player.playSound("mob.wither.spawn");
    player.sendMessage("§2§l[닥터둠] §a둠봇 군단, 강림하라!");
    for (let i = -1; i <= 1; i++) {
      const spawnPos = { x: player.location.x + i * 2, y: player.location.y + 4, z: player.location.z + 2 };
      const bot = dim.spawnEntity("minecraft:wither_skeleton", spawnPos);
      bot.nameTag = "§2[둠봇]";
      dim.spawnParticle("minecraft:totem_particle", spawnPos);
    }
  }
  // 4. 시간 정지 (32칸, 8초)
  else if (idx === 3) {
    player.playSound("beacon.deactivate");
    player.sendMessage("§2§l[닥터둠] §a시간이여, 멈춰라! (8초)");
    for (const target of dim.getEntities({ location: player.location, maxDistance: 32, excludeNames: [player.name] })) {
      target.addEffect("slowness", 160, { amplifier: 255, showParticles: false });
      target.addEffect("mining_fatigue", 160, { amplifier: 255, showParticles: false });
      target.addEffect("weakness", 160, { amplifier: 255, showParticles: false });
    }
  }
});
