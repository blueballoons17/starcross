import { ProfileChecklist } from "@/components/discovery/Tools";
import { ToolPage } from "@/components/discovery/ToolPage";
import { publicMetadata } from "@/lib/discovery/metadata";
export const dynamic="force-static";
const path="/tools/profile-grader";
export const metadata=publicMetadata(path);
export default function Page(){return <ToolPage title="Dating profile checklist" path={path} paragraphs={[
"A good profile gives a stranger enough information to begin a conversation without requiring you to disclose private details. This checklist focuses on choices within your control: clear photos, honesty, specificity, conversation starters and privacy. It is not a score of attractiveness, personality or romantic compatibility. It does not upload images or store your responses.",
"Use a photo that looks like you today and feels representative of how you want to show up. You do not need to stage an extravagant lifestyle. If you include a photo with another person, consider their privacy and make it clear which person is you. Prompt answers that name an activity, book, neighborhood category or hobby may give someone a concrete way to respond.",
"Describe what you are actually open to, rather than what you think a stranger expects to hear. If you want a relationship, you can say so without promising an immediate commitment. If you are not sure yet, honesty is useful. Specific examples of what you enjoy make a profile more personal than a string of broad adjectives.",
"Do a privacy check before publishing: avoid addresses, work schedules, financial details, IDs and anything that could disclose your location in real time. When communicating with new people, avoid sharing sensitive information or agreeing to requests that make you uncomfortable. You can revisit your profile whenever your preferences change. A completed checklist is only a starting point, and there is no guarantee of more matches."
]}><ProfileChecklist/></ToolPage>}
