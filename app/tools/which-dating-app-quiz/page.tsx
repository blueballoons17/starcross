import { AppQuiz } from "@/components/discovery/Tools";
import { ToolPage } from "@/components/discovery/ToolPage";
import { publicMetadata } from "@/lib/discovery/metadata";
export const dynamic="force-static";
const path="/tools/which-dating-app-quiz";
export const metadata=publicMetadata(path);
export default function Page(){return <ToolPage title="Which dating app should I try?" path={path} paragraphs={[
"This short quiz compares discovery styles, rather than making a claim about which service is best for everyone. We use documented product positioning from our reviewed app catalog. Your answers stay in the browser, and the suggestions do not estimate your odds of finding a partner. The quiz considers only your stated interaction preferences and time.",
"Prompt-oriented profiles can be useful when you prefer to learn something about another person before sending a message. Swipe-based navigation may suit people who prefer a quick way to explore a pool of profiles, while curated suggestions can reduce the time spent browsing. An astrology-themed experience may appeal if you enjoy using that framework as a conversation starter, but it cannot predict relationship outcomes.",
"Try an option without committing to a paid plan first. Prices, available features and the active local pool can vary, and the quiz does not measure any of those factors. Compare the current free experience, read safety and privacy policies, and notice whether the platform feels manageable for you. You can always stop using an app or try a different one.",
"Kindred Stars publishes this tool and is included as one option because it has an astrology-based focus. Its inclusion is a disclosure of a relevant feature, not a claim of superiority. A good dating experience depends on mutual interest, respect, boundaries and compatible expectations. Whatever you try, use your own judgment and take your time."
]}><AppQuiz/></ToolPage>}
