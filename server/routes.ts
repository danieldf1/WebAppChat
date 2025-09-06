import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertDocumentSchema, insertChatSchema, insertMessageSchema } from "@shared/schema";
import { searchWithCybersecurityRole, generateCybersecurityResponse, generateCybersecurityInsights } from "./webSearch";
import multer from "multer";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configure multer for file uploads
const upload = multer({ 
  dest: path.join(__dirname, '../uploads/'),
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(null, false);
    }
  },
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // User authentication routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      const existingUser = await storage.getUserByEmail(userData.email);
      
      if (existingUser) {
        return res.status(409).json({ message: "User already exists" });
      }

      const user = await storage.createUser(userData);
      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      res.status(400).json({ message: "Invalid user data" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      const user = await storage.getUserByEmail(email);
      
      if (!user || user.password !== password) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const { password: _, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      res.status(500).json({ message: "Login failed" });
    }
  });

  // Document routes
  app.get("/api/documents/:userId", async (req, res) => {
    try {
      const documents = await storage.getDocuments(req.params.userId);
      res.json(documents);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch documents" });
    }
  });

  app.post("/api/documents/upload", upload.array('files'), async (req, res) => {
    try {
      const { userId, category = "General" } = req.body;
      const files = req.files as Express.Multer.File[];
      
      if (!files || files.length === 0) {
        return res.status(400).json({ message: "No files uploaded" });
      }

      const documents = [];
      
      for (const file of files) {
        // In a real implementation, you would:
        // 1. Extract text using pdf-parse
        // 2. Generate embeddings using @xenova/transformers
        // 3. Store embeddings in database
        
        const mockExtractedText = `Extracted text from ${file.originalname}`;
        
        const document = await storage.createDocument({
          userId,
          filename: file.originalname,
          category,
          extractedText: mockExtractedText,
          filePath: file.path
        });
        
        documents.push(document);
      }
      
      res.json(documents);
    } catch (error) {
      res.status(500).json({ message: "Failed to upload documents" });
    }
  });

  app.delete("/api/documents/:id", async (req, res) => {
    try {
      const document = await storage.getDocument(req.params.id);
      if (document) {
        // Delete file from filesystem
        if (fs.existsSync(document.filePath)) {
          fs.unlinkSync(document.filePath);
        }
        await storage.deleteDocument(req.params.id);
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete document" });
    }
  });

  // Chat routes
  app.get("/api/chats/:userId", async (req, res) => {
    try {
      const chats = await storage.getChats(req.params.userId);
      res.json(chats);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch chats" });
    }
  });

  app.post("/api/chats", async (req, res) => {
    try {
      const chatData = insertChatSchema.parse(req.body);
      const chat = await storage.createChat(chatData);
      res.json(chat);
    } catch (error) {
      res.status(400).json({ message: "Invalid chat data" });
    }
  });

  app.delete("/api/chats/:id", async (req, res) => {
    try {
      await storage.deleteChat(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete chat" });
    }
  });

  // Message routes
  app.get("/api/messages/:chatId", async (req, res) => {
    try {
      const messages = await storage.getMessages(req.params.chatId);
      res.json(messages);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  app.post("/api/messages", async (req, res) => {
    try {
      const messageData = insertMessageSchema.parse(req.body);
      const message = await storage.createMessage(messageData);
      res.json(message);
    } catch (error) {
      res.status(400).json({ message: "Invalid message data" });
    }
  });

  // Search route with cybersecurity role
  app.post("/api/search", async (req, res) => {
    try {
      const { query, userId, chatId } = req.body;
      
      // 1. Search in documents first for relevant cybersecurity content
      const userDocuments = await storage.getDocuments(userId);
      let documentResults: any[] = [];
      let documentConfidence = 0;
      
      // Simple text search in documents (can be enhanced with embeddings later)
      if (userDocuments.length > 0) {
        documentResults = userDocuments.filter(doc => 
          doc.extractedText.toLowerCase().includes(query.toLowerCase()) ||
          doc.filename.toLowerCase().includes(query.toLowerCase())
        );
        documentConfidence = documentResults.length > 0 ? 70 : 0;
      }
      
      // 2. Perform web search with cybersecurity role
      const webSearchResults = await searchWithCybersecurityRole(query);
      const webConfidence = webSearchResults.results.length > 0 ? 85 : 30;
      
      // 3. Generate response with cybersecurity expertise
      let responseContent = generateCybersecurityResponse(query, webSearchResults.results);
      
      // Add document information if found
      if (documentResults.length > 0) {
        responseContent += `\n\nTambién encontré información relevante en tus documentos: ${documentResults.map(doc => doc.filename).join(', ')}. `;
        responseContent += `Esta información local complementa mi análisis de las fuentes web especializadas.`;
      }
      
      // Add cybersecurity insights
      const insights = generateCybersecurityInsights(query);
      responseContent += `\n\n${insights}`;
      
      // 4. Determine primary source and confidence
      const primarySource = documentResults.length > 0 ? 'documents' : 'web';
      const overallConfidence = Math.max(documentConfidence, webConfidence);
      
      // 5. Prepare source details for web results
      let sourceDetails = null;
      if (webSearchResults.results.length > 0) {
        sourceDetails = JSON.stringify({
          results: webSearchResults.results,
          searchQuery: webSearchResults.query,
          cybersecurityRole: true
        });
      }
      
      // 6. Save the AI response message
      const message = await storage.createMessage({
        chatId,
        userId,
        content: responseContent,
        isUserMessage: false,
        source: primarySource,
        sourceDetails,
        confidence: overallConfidence
      });
      
      res.json(message);
    } catch (error) {
      console.error('Search error:', error);
      
      // Fallback response with role personality
      const fallbackResponse = `Como especialista en ciberseguridad que integra las metodologías de Kevin Mitnick, Linus Torvalds y Marc Rogers, puedo ayudarte con tu consulta "${req.body.query}" aunque encuentre dificultades técnicas temporales. Mi enfoque combina análisis de vulnerabilidades, desarrollo seguro y defensa de infraestructura crítica.`;
      
      const fallbackMessage = await storage.createMessage({
        chatId: req.body.chatId,
        userId: req.body.userId,
        content: fallbackResponse,
        isUserMessage: false,
        source: 'ai_role',
        confidence: 60
      });
      
      res.json(fallbackMessage);
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
