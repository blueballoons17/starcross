const preview=process.env.DISCOVERY_PREVIEW_URL;
if(!preview||!/^https:\/\/[a-z0-9-]+\.vercel\.app$/.test(preview))throw new Error("Set the exact Vercel preview URL.");
module.exports={ci:{
 collect:{numberOfRuns:3,url:["/","/best-dating-apps-2026","/vs/hinge-vs-bumble","/tools/profile-grader"].map(path=>preview+path),settings:{chromeFlags:"--no-sandbox",extraHeaders:process.env.VERCEL_AUTOMATION_BYPASS_SECRET?{"x-vercel-protection-bypass":process.env.VERCEL_AUTOMATION_BYPASS_SECRET}:{}}},
 assert:{assertions:{"categories:performance":["error",{minScore:0.9}],"categories:accessibility":["error",{minScore:0.95}],"categories:seo":["error",{minScore:1}]}},
 upload:{target:"filesystem",outputDir:"./.lighthouseci-results"}
}};
