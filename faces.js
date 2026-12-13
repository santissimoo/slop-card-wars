const navy='#192849'
const sigils={
  pig:`<path fill="#eb82ad" d="M9 33Q-5 15 14 19L20 6L26 17L41 10L39 26Q49 52 31 53L28 58L21 56L18 51L9 54Z"/><path d="M13 26L19 28M34 24L29 27" fill="none"/><path fill="#ffc8d2" d="M14 41Q11 32 25 31Q42 30 39 41T15 45Z"/><path d="M22 37v5m10-6v5M9 34Q-1 32 4 44" fill="none"/><path fill="#f4dc59" d="M18 15L12 3L21 6L25 1L30 8L36 4L33 16Z"/>`,
  tower:`<path fill="#6550a6" d="M11 56L16 20H34L39 56Z"/><path fill="#aa80d9" d="M25 56L29 21H35L39 56Z"/><path fill="#fe7373" d="M8 23L24 4L42 23Z"/><path fill="#ffdd71" d="M17 31Q21 22 23 31V35H17ZM29 31Q32 23 34 31V35H29Z"/><path d="M18 55V46Q23 38 27 46V55" fill="#293b6d"/>`,
  volcano:`<path fill="#572d51" d="M0 56L14 22H29L45 56Z"/><path fill="#f26e26" d="M11 30L15 21L8 5L20 12L25 0L26 15L40 6L31 24L38 38L27 31L22 44L20 27Z"/><path fill="#fff98f" d="M17 23L22 15L27 24Z"/><path d="M12 40l5 3m17-4l-5 3" stroke="#ffec79"/>`,
  teleport:`<ellipse cx="20" cy="29" rx="15" ry="26" fill="#9ff7dc"/><ellipse cx="20" cy="29" rx="10" ry="19" fill="#3d3678"/><path d="M5 29L32 24L29 16L46 27L31 42L32 34L5 37Z" fill="#ffcd60"/><path d="M27 4v7m-3-4h7M40 44v10m-5-5h10" stroke="#fff"/>`,
  castle:`<path fill="#375ccb" d="M4 52V15H9V21H14V15H19V32H27V15H32V21H37V15H42V52Z"/><path fill="#90dcff" d="M16 38V7H21V13H26V7H31V38Z"/><path fill="#1c214b" d="M17 52V43Q23 35 29 43V52Z"/><path stroke="#fff4a9" d="M11 28V33M34 28V33M23 19V25"/>`,
  swamp:`<ellipse cx="23" cy="41" rx="22" ry="11" fill="#93eaad"/><ellipse cx="29" cy="39" rx="13" ry="6" fill="#2b89ad"/><path d="M11 44L14 26L3 17L13 20L10 6L19 22L29 12L19 31L22 44Z" fill="#71415e"/><path d="M32 39L37 19M35 39L44 30" stroke="#fff48c"/><circle cx="31" cy="47" r="2" fill="#fff"/>`,
  corn:`<path d="M23 52Q-2 22 24 2Q48 17 23 52Z" fill="#ffdb37"/><path fill="none" stroke="#b76b1b" d="M14 15L31 18M12 23L33 26M13 31L33 34M22 8L18 36M28 13L25 39"/><path d="M24 55Q4 43 2 19Q21 31 24 47Q28 26 44 21Q42 46 24 55Z" fill="#72c64d"/>`,
  school:`<path fill="#608ee9" d="M7 52V23L23 8L40 23V52Z"/><path fill="#b0e5ff" d="M2 24L23 4L44 24L40 28L23 13L6 28Z"/><path d="M18 52V36H28V52M9 31H14V38H9ZM32 31H37V38H32Z" fill="#ffef89"/><circle cx="23" cy="24" r="4" fill="#fff"/>`
}
export function face(d){
  return `<svg width="52" height="74" viewBox="0 0 52 74" aria-hidden="true">
    <rect x=".8" y=".8" width="50.4" height="72.4" rx="3" fill="#fff7cd" stroke="#46301e" stroke-width="1.6"/>
    <rect x="3.5" y="3.5" width="45" height="53" rx="2" fill="${d.tint}"/>
    <path d="M5 47L10 34L7 31L22 30L10 12L25 18L32 6L35 21L47 12L41 34L47 48L29 42L21 54Z" fill="#fff2a2" opacity=".45"/>
    <g stroke="#232542" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round" transform="translate(5 4) scale(.88)">${sigils[d.art]}</g>
    <text x="26" y="67" fill="${navy}" text-anchor="middle" font-size="${d.name.length>9?6.7:8.25}" font-family="Arial,sans-serif" font-weight="900" letter-spacing="-.28">${d.name}</text></svg>`
}
