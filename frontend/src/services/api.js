export const API_BASE = "http://localhost:8080";

const _F = new Set(["anna","kayla","maria","sophie","sarah","emma","jessica","ashley","emily","madison","olivia","isabella","ava","mia","abigail","elizabeth","charlotte","amelia","harper","ella","evelyn","lily","sofia","camila","natalie","grace","zoe","hannah","ellie","victoria","claire","aurora","chloe","luna","nora","stella","maya","penelope","layla","scarlett","aria","violet","leah","lillian","samantha","alice","addison","audrey","brooklyn","bella","eleanor","diana","ruby","molly","zoey","quinn","lucy","kylie","piper","lydia","faith","caroline","kate","katie","katherine","lisa","linda","laura","lauren","lexi","lena","nina","naomi","nicole","nancy","rachel","rebecca","rose","rita","sandra","stephanie","susan","tanya","tina","vanessa","wendy","amy","amber","angela","ann","anne","annie","bianca","brenda","brianna","brooke","cassie","chelsea","crystal","daisy","dana","daniela","demi","destiny","donna","elena","elisa","eloise","eva","fiona","freya","gina","gloria","hailey","haley","heather","helen","holly","iris","jade","jane","janet","jasmine","jenna","jennifer","jenny","jess","jessie","joanna","julia","julie","kaitlyn","karen","kim","kimberly","kristen","kristina","lara","leigh","lorena","lori","louise","lucia","maggie","mandy","megan","melanie","melissa","michelle","miranda","monica","morgan","paige","patricia","paula","priya","rhonda","robyn","shelby","sierra","stacy","tara","teresa","tiffany","vera","willow","ximena"])
function _hash(str) {
    let h = 0
    for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) & 0xffff
    return h
}
export function getAvatarUrl(username) {
    if (!username) return "https://randomuser.me/api/portraits/men/0.jpg"
    const name = username.toLowerCase().trim().split(/[\s_.-]/)[0]
    const gender = _F.has(name) ? "women" : "men"
    const index = _hash(username) % 70
    return `https://randomuser.me/api/portraits/${gender}/${index}.jpg`
}
export function getChannelAvatarUrl(channelName) {
    const seed = encodeURIComponent(channelName || "channel")
    return `https://picsum.photos/seed/${seed}/80/80`
}
export const API_URL = `${API_BASE}/api`;

export async function apiFetch(endpoint, options = {}) {
    const res = await fetch(`${API_URL}${endpoint}`, {
        credentials: "include",
        ...options,
    });
    return res;
}

export const getVideos = async (page = 0, size = 12) => {
    try {
        const res = await apiFetch(`/videos?page=${page}&size=${size}`);
        const data = await res.json();
        return data;
    } catch (error) {
        console.error("Error fetching videos:", error);
        return { content: [], totalPages: 0, totalElements: 0 };
    }
};
