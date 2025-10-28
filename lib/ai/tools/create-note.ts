import prisma from "@/lib/prisma";
import { tool } from "ai";
import { z } from "zod";

export const createNote = (userId: string) =>
  tool({
    description:
      "Create a note or Save to Note with title and content. Use this when the user asks to create, save, or make a note.",
    inputSchema: z.object({
      title: z.string().describe("The title of the note"),
      content: z.string().describe("The content/body of the note"),
    }),
    execute: async ({ title, content }) => {
      console.log("CREATE NOTE TOOL CALL", { title, content });
      
      try {
        // ✅ Validate inputs
        if (!title?.trim()) {
          return {
            success: false,
            message: "Title cannot be empty",
          };
        }

        if (!content?.trim()) {
          return {
            success: false,
            message: "Content cannot be empty",
          };
        }

        const note = await prisma.note.create({
          data: {
            userId,
            title: title.trim(),
            content: content.trim(),
          },
        });

        console.log("Note created successfully:", note.id);

        return {
          success: true,
          message: `Note "${title}" created successfully`,
          noteId: note.id,
          title: note.title,
          content: note.content,
        };
      } catch (error) {
        console.error("Create note error:", error);
        
        return {
          success: false,
          message: "Failed to create note",
          error: error instanceof Error ? error.message : "Unknown error",
        };
      }
    },
  });