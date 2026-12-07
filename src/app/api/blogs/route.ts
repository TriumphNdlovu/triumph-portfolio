import fs from "fs";
import path from "path";
import matter from "gray-matter";

export async function GET() {
  const blogDirectory = path.join(process.cwd(), "src/posts");

  const blogs = fs
    .readdirSync(blogDirectory)
    .filter((f) => f.endsWith(".md"))
    .map((filename) => {
      const { data, content } = matter(fs.readFileSync(path.join(blogDirectory, filename), "utf8"));
      return {
        title: data.title ?? filename,
        date: data.date ?? "",
        author: data.author ?? "",
        description: data.description ?? "",
        readmeContent: content,
        slug: filename.replace(/\.md$/, ""),
      };
    })
    // newest first (unparseable dates sink to the bottom)
    .sort((a, b) => (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0));

  return Response.json(blogs);
}
