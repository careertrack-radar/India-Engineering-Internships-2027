import fs from "node:fs";

const FEED_URL = "https://www.careertrack.site/api/public/feed.json";

async function run() {
  const res = await fetch(FEED_URL);
  if (!res.ok) throw new Error(`Feed fetch failed: ${res.status}`);
  const data = await res.json();

  const items = Array.isArray(data) ? data : data.opportunities || data.items || [];
  const updatedDate = new Date().toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });

  const escape = (str = "—") =>
    String(str).replace(/\|/g, "\\|").replace(/\n/g, " ").trim();

  const formatRow = (item) => {
    const org = escape(item.organization || item.company);
    const role = escape(item.title);
    const branches = Array.isArray(item.branches)
      ? item.branches.map((b) => b.toUpperCase()).join(", ")
      : escape(item.branches || "All");
    const stipend = escape(item.stipend || "Not disclosed");
    const location = escape(item.location || "India");
    const deadline = escape(item.deadline || "Rolling");
    const link = item.url || "https://www.careertrack.site/internships";
    return `| **${org}** | ${role} | ${branches} | ${stipend} | ${location} | ${deadline} | [Apply / Details](${link}) |`;
  };

  const internships = items.filter((i) => i.type !== "job");
  const jobs = items.filter((i) => i.type === "job");

  const tableHeader = [
    "| Organization | Role | Branches | Stipend / Package | Location | Deadline | Link |",
    "| :--- | :--- | :--- | :--- | :--- | :--- | :--- |",
  ].join("\n");

  const readme = `# India Engineering, PSU & Research Internships 2027

> **Auto-updated every 6 hours** from [CareerTrack.site](https://www.careertrack.site) — Verified Indian engineering internships, PSU apprenticeships, IIT/DRDO/ISRO research fellowships, and early-career GET roles.
>
> **Last Sync:** ${updatedDate} IST • **Active Listings:** ${items.length}

### Quick Links
- [Filter by Branch & CGPA Eligibility](https://www.careertrack.site/internships)
- [Core Branch Stipend & PSU Package Explorer](https://www.careertrack.site/tools/stipend-explorer)
- [IIT/NIT Professor Cold-Email Generator](https://www.careertrack.site/tools/cold-email-generator)
- [PSU-Format CGPA to Percentage Converter](https://www.careertrack.site/tools/cgpa-to-percentage)

---

## Student Internships, Research Fellowships & Apprenticeships (${internships.length})

${tableHeader}
${internships.map(formatRow).join("\n")}

---

## Early-Career & Graduate Engineer Trainee (GET) Roles (${jobs.length})

${tableHeader}
${jobs.map(formatRow).join("\n")}

---

*Maintained automatically by [CareerTrack Radar](https://www.careertrack.site). Star this repo to track 2027 cycles!*
`;

  fs.writeFileSync("README.md", readme, "utf8");
  console.log(`Updated README.md with ${items.length} opportunities.`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
