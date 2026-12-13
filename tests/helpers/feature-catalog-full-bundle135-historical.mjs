import assert from "node:assert/strict";
import fs from "node:fs";
import {createHash} from "node:crypto";
import {featureFamilyNativeChromeHistoricalSource,featureFamilyNativeChromeHistoricalSnapshot} from "./feature-family-native-chrome-historical.mjs";
import {featureFamilyReadabilityHistoricalSource} from "./feature-family-readability-historical.mjs";
import {galleryCustomerCopyHistoricalSource,galleryCustomerCopyHistoricalSnapshot} from "./gallery-customer-copy-historical.mjs";

const raw=fs.readFileSync(new URL("../fixtures/feature-catalog-full-bundle135.json",import.meta.url),"utf8").replace(/\r\n/g,"\n");
assert.equal(createHash("sha256").update(raw).digest("hex"),"bcde5343c0494c81f7deefeb9fcae35293f2ecee4e35e4a35ff4d84ae0f08d28");
const fixture=JSON.parse(raw),file="static/portal/portal-i18n.js",rows=fixture.records;
assert.equal(fixture.base_sha,"fdfe2f753e641c5a5ecc7d6a19305fa3c42b7b30");
assert.equal(fixture.beforeLfSha256,"a342ad1156e277bb3a529b6cda7b396fde528d19bae098a8662c392fb197ae1c");
assert.equal(fixture.afterLfSha256,"6c6e866460c6e0473ecd7dbe6715673cf7ab6019b92f2dd44fa966f21c7105e2");
assert.equal(rows.length,289);assert.equal(fixture.changedExisting.length,286);assert.equal(fixture.missingKeys.length,39);
const canonicalRaw=fs.readFileSync(new URL("../fixtures/feature-catalog-descriptions108.json",import.meta.url),"utf8").replace(/\r\n/g,"\n");
assert.equal(createHash("sha256").update(canonicalRaw).digest("hex"),fixture.canonicalFixtureLfSha256);
const canonical=JSON.parse(canonicalRaw).copy,prefix="featureCatalog.entry.",locales=["vi","en","zh"];
const added=new Set(fixture.missingKeys.flatMap(key=>[prefix+key+".title",prefix+key+".description"]));
const expectedKeys=new Set(fixture.keys.flatMap(key=>[prefix+key+".title",prefix+key+".description"]));
assert.equal(added.size,78);assert.equal(expectedKeys.size,270);
const failure="Unreviewed full-bundle135 historical";
const SUBDUB_FALLBACK_MARKER = "    const extensionBalanceFallback = {";
const SUBDUB_BANNER_MARKER = "    const extensionBannerHtml = `";
const SUBDUB_BALANCE_NEW = '<span>${safeText(extensionBalanceFallback)}</span>';
const SUBDUB_BALANCE_OLD = '<span>${safeText(uiText("subdubExtensionUi.balanceBody", "Cần tài khoản đã nạp Xu để sử dụng dịch trực tiếp."))}</span>';

function peelSubdubCustomerFallback(source, target) {
  if (target !== "static/portal/portal.js" || !source.includes(SUBDUB_FALLBACK_MARKER)) return source;
  assert.equal(source.split(SUBDUB_FALLBACK_MARKER).length - 1, 1, failure);
  const start = source.indexOf(SUBDUB_FALLBACK_MARKER);
  const banner = source.indexOf(SUBDUB_BANNER_MARKER, start);
  assert(banner > start, failure);
  const prefix = source.slice(0, start);
  const suffix = source.slice(banner).replace(SUBDUB_BALANCE_NEW, SUBDUB_BALANCE_OLD);
  assert.notEqual(suffix, source.slice(banner), failure);
  return prefix + suffix;
}

const DECL_PREFIX='"featureCatalog.entry.';
const allKeyIds=new Map(),isAdded=[];let maxKeyLen=0;
for(const key of expectedKeys){allKeyIds.set(key,allKeyIds.size);isAdded.push(added.has(key)?1:0);if(key.length>maxKeyLen)maxKeyLen=key.length;}
for(const key of added)if(!allKeyIds.has(key)){allKeyIds.set(key,allKeyIds.size);isAdded.push(1);if(key.length>maxKeyLen)maxKeyLen=key.length;}
const isAddedId=new Uint8Array(isAdded);
const rowLocaleIds=new Uint8Array(rows.length);
const rowNews=rows.map((row,i)=>{const loc=locales.indexOf(row.locale);assert(loc>=0,failure);rowLocaleIds[i]=loc;return row.new;});
let minNewLen=Infinity,recordLcp=rowNews[0];
for(const s of rowNews){if(s.length<minNewLen)minNewLen=s.length;let k=0,lim=Math.min(recordLcp.length,s.length);while(k<lim&&recordLcp.charCodeAt(k)===s.charCodeAt(k))k++;recordLcp=recordLcp.slice(0,k);}
const prefixLen=Math.min(minNewLen,64),prefixBuckets=new Map();
for(let i=0;i<rowNews.length;i++){const k=rowNews[i].slice(0,prefixLen),b=prefixBuckets.get(k);if(b)b.push(i);else prefixBuckets.set(k,[i]);}
let lcpStep=recordLcp.length;
for(let k=1;k<recordLcp.length;k++)if(recordLcp.startsWith(recordLcp.slice(k))){lcpStep=k;break;}
const fallbackPattern=recordLcp.length>=8?"":(()=>{
  const root=new Map();
  for(const s of prefixBuckets.keys()){let n=root;for(let i=0;i<s.length;i++){let c=n.get(s[i]);if(!c){c=new Map();n.set(s[i],c);}n=c;}}
  const emit=n=>!n.size?"":((p=>p.length===1?p[0]:"(?:"+p.join("|")+")")([...n].map(([ch,c])=>ch.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+emit(c))));
  return emit(root);
})();
let mustSequential=recordLcp.length<8;
for(let i=0;i<rows.length&&!mustSequential;i++){
  const o=rows[i].old;if(o.indexOf(recordLcp,1)!==-1)mustSequential=true;
  for(let k=1;k<recordLcp.length&&!mustSequential;k++)if(o.endsWith(recordLcp.slice(0,k)))mustSequential=true;
  for(let j=i+1;j<rows.length&&!mustSequential;j++){const t=rowNews[j].lastIndexOf(recordLcp);if(o.includes(rowNews[j])||rowNews[j].includes(o)||(t>0&&o.startsWith(rowNews[j].slice(t))))mustSequential=true;}
}
function scanDeclarations(source,counts){
  let hasAdded=false,pos=0;const len=source.length;
  while((pos=source.indexOf(DECL_PREFIX,pos))!==-1){
    let ls=pos-1;while(ls>=0&&(source.charCodeAt(ls)===32||source.charCodeAt(ls)===9))ls--;
    const prev=ls>=0?source.charCodeAt(ls):-1;
    if(prev>=0&&prev!==10&&prev!==13&&prev!==0x2028&&prev!==0x2029){pos+=DECL_PREFIX.length;continue;}
    const limit=Math.min(len-2,pos+1+maxKeyLen);
    for(let p=pos+DECL_PREFIX.length;p<=limit;p++){
      const ch=source.charCodeAt(p);
      if(ch===34){if(source.charCodeAt(p+1)===58){const id=allKeyIds.get(source.slice(pos+1,p));if(id!==undefined){if(counts)counts[id]++;if(isAddedId[id]){if(!counts)return true;hasAdded=true;}}}break;}
      if(ch===10||ch===13)break;
    }
    pos+=DECL_PREFIX.length;
  }
  return hasAdded;
}
const hasSingle=(text,needle)=>{const first=text.indexOf(needle);return first>=0&&text.indexOf(needle,first+needle.length)===-1;};
function matchBucket(source,pos,bucket,foundPos){
  if(!bucket)return;
  for(let k=0;k<bucket.length;k++){const idx=bucket[k];if(source.startsWith(rowNews[idx],pos)){assert(foundPos[idx]===-1,failure);foundPos[idx]=pos;}}
}

export function featureCatalogFullBundle135HistoricalSource(source,target){
  source = peelSubdubCustomerFallback(source, target);
  // Preserve the prior leaf's classification for its shared owner boundaries.
  if(target===file&&scanDeclarations(source,null)){assert(hasSingle(source,"  const FEATURE_CATALOG_MESSAGES = {"),failure);assert(hasSingle(source,"\n  // Media Studio follows"),failure);}
  source=galleryCustomerCopyHistoricalSource(source,target);
  source=featureFamilyNativeChromeHistoricalSource(source,target);
  source=featureFamilyReadabilityHistoricalSource(source,target);
  if(target!==file)return source;
  const counts=new Int32Array(allKeyIds.size);
  // Without new owned keys, preserve OLD/unknown edits for the original pin.
  if(!scanDeclarations(source,counts))return source;
  for(let i=0;i<expectedKeys.size;i++)assert.equal(counts[i],3,failure);
  const start="  const FEATURE_CATALOG_MESSAGES = {",end="\n  // Media Studio follows";
  const lower=source.indexOf(start),upper=source.indexOf(end,lower);
  assert(lower>=0&&upper>lower&&source.indexOf(start,lower+start.length)===-1&&source.indexOf(end,upper+end.length)===-1,failure);
  const section=source.slice(lower,upper),bounds=[];
  for(const[index,locale]of locales.entries()){
    const first="    "+locale+": {\n",last=index<2?"\n    },\n    "+locales[index+1]+": {":"\n    }\n  };";
    const a=section.indexOf(first),b=section.indexOf(last,a);
    assert(a>=0&&b>a&&section.indexOf(first,a+first.length)===-1&&section.indexOf(last,b+last.length)===-1,failure);
    bounds.push({lower:lower+a+first.length,upper:lower+b});
  }
  const foundPos=new Int32Array(rows.length).fill(-1);
  if(recordLcp.length>=8){for(let pos=0;(pos=source.indexOf(recordLcp,pos))!==-1;pos+=lcpStep)matchBucket(source,pos,prefixBuckets.get(source.slice(pos,pos+prefixLen)),foundPos);}
  else{const re=new RegExp(fallbackPattern,"g");for(let m;(m=re.exec(source))!==null;re.lastIndex=m.index+1)matchBucket(source,m.index,prefixBuckets.get(m[0]),foundPos);}
  let prior=-1,prevEnd=0,overlap=mustSequential;
  for(let i=0;i<rows.length;i++){
    const at=foundPos[i],bound=bounds[rowLocaleIds[i]];
    assert(at>=bound.lower&&at+rowNews[i].length<=bound.upper&&at>prior,failure);
    if(at<prevEnd)overlap=true;
    prior=at;prevEnd=at+rowNews[i].length;
  }
  if(overlap){for(const row of rows)source=source.replace(row.new,()=>row.old);return source;}
  const parts=[];let cursor=0;
  for(let i=0;i<rows.length;i++){parts.push(source.slice(cursor,foundPos[i]),rows[i].old);cursor=foundPos[i]+rowNews[i].length;}
  parts.push(source.slice(cursor));
  return parts.join("");
}

export function featureCatalogFullBundle135HistoricalSnapshot(entries,locale){
  assert(locales.includes(locale)&&Array.isArray(entries),failure);
  entries=galleryCustomerCopyHistoricalSnapshot(entries,locale);
  entries=featureFamilyNativeChromeHistoricalSnapshot(entries,locale);
  if(!entries.some(row=>Array.isArray(row)&&added.has(row[0])))return entries;
  const owned=entries.filter(row=>Array.isArray(row)&&expectedKeys.has(row[0]));
  const expectedOrder=[...added,...Object.keys(fixture.beforeCatalog[locale])];
  assert.equal(owned.length,270,failure);assert.equal(new Set(owned.map(row=>row[0])).size,270,failure);
  assert.deepEqual(owned.map(row=>row[0]),expectedOrder,failure);
  for(const[key,value]of owned){
    const found=key.match(/^featureCatalog\.entry\.([a-z0-9_]+)\.(title|description)$/);
    assert.equal(value,canonical[locale][found[1]][found[2]],failure);
  }
  const changed=new Map(fixture.changedExisting.filter(row=>row.locale===locale).map(row=>[row.key,row.old]));
  return entries.filter(row=>!added.has(row[0])).map(row=>changed.has(row[0])?[row[0],changed.get(row[0])]:row);
}
