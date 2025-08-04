"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Checkbox } from "@/components/ui/checkbox"
import { Textarea } from "@/components/ui/textarea"
import { Download, FileCode, Settings, Zap } from "lucide-react"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"

export default function NodejsTemplateGenerator() {
  const [projectName, setProjectName] = useState("my-nodejs-app")
  const [description, setDescription] = useState("A Node.js application with MongoDB and authentication")
  const [language, setLanguage] = useState("javascript")
  const [includeAuth, setIncludeAuth] = useState(true)
  const [includeSwagger, setIncludeSwagger] = useState(false)
  const [includeCors, setIncludeCors] = useState(true)
  const [includeHelmet, setIncludeHelmet] = useState(true)
  const [isGenerating, setIsGenerating] = useState(false)

  const generateProject = async () => {
    setIsGenerating(true)

    try {
      // Import JSZip dynamically
      const JSZip = (await import("jszip")).default
      const zip = new JSZip()

      // Generate project files based on configuration
      const files = generateProjectFiles({
        projectName,
        description,
        language,
        includeAuth,
        includeSwagger,
        includeCors,
        includeHelmet,
      })

      // Add files to zip
      Object.entries(files).forEach(([path, content]) => {
        zip.file(path, content)
      })

      // Generate zip file
      const zipBlob = await zip.generateAsync({ type: "blob" })

      // Download zip file
      const url = URL.createObjectURL(zipBlob)
      const a = document.createElement("a")
      a.href = url
      a.download = `${projectName}.zip`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error("Error generating project:", error)
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Node.js + Mongoose Template Generator</h1>
          <p className="text-slate-600 text-lg">
            Generate a complete Node.js project with MongoDB, authentication, and MVC pattern
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Configuration Panel */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Project Configuration
              </CardTitle>
              <CardDescription>Configure your Node.js project settings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="projectName">Project Name</Label>
                <Input
                  id="projectName"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  placeholder="my-nodejs-app"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Project description..."
                  rows={3}
                />
              </div>

              <div className="space-y-3">
                <Label>Language Support</Label>
                <RadioGroup value={language} onValueChange={setLanguage}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="javascript" id="javascript" />
                    <Label htmlFor="javascript">JavaScript</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="typescript" id="typescript" />
                    <Label htmlFor="typescript">TypeScript</Label>
                  </div>
                </RadioGroup>
              </div>

              <Separator />

              <div className="space-y-4">
                <Label>Additional Features</Label>

                <div className="flex items-center space-x-2">
                  <Checkbox id="auth" checked={includeAuth} onCheckedChange={setIncludeAuth} />
                  <Label htmlFor="auth">Passport.js Authentication</Label>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox id="swagger" checked={includeSwagger} onCheckedChange={setIncludeSwagger} />
                  <Label htmlFor="swagger">Swagger API Documentation</Label>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox id="cors" checked={includeCors} onCheckedChange={setIncludeCors} />
                  <Label htmlFor="cors">CORS Support</Label>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox id="helmet" checked={includeHelmet} onCheckedChange={setIncludeHelmet} />
                  <Label htmlFor="helmet">Helmet Security</Label>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Features Panel */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5" />
                Included Features
              </CardTitle>
              <CardDescription>What's included in your generated project</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                  <div>
                    <h4 className="font-medium">MVC Architecture</h4>
                    <p className="text-sm text-slate-600">
                      Organized folder structure with Models, Views, and Controllers
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                  <div>
                    <h4 className="font-medium">MongoDB with Mongoose</h4>
                    <p className="text-sm text-slate-600">Pre-configured database connection and models</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                  <div>
                    <h4 className="font-medium">Utility Functions</h4>
                    <p className="text-sm text-slate-600">
                      tryCatch.js for error handling and paginate.js for pagination
                    </p>
                  </div>
                </div>

                {includeAuth && (
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                    <div>
                      <h4 className="font-medium">Authentication</h4>
                      <p className="text-sm text-slate-600">Passport.js with local strategy and JWT tokens</p>
                    </div>
                  </div>
                )}

                {includeSwagger && (
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                    <div>
                      <h4 className="font-medium">API Documentation</h4>
                      <p className="text-sm text-slate-600">Swagger UI for interactive API documentation</p>
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                  <div>
                    <h4 className="font-medium">Environment Configuration</h4>
                    <p className="text-sm text-slate-600">dotenv setup with example configuration</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                  <div>
                    <h4 className="font-medium">Express.js Setup</h4>
                    <p className="text-sm text-slate-600">Pre-configured Express server with middleware</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Generate Button */}
        <div className="mt-8 text-center">
          <Button onClick={generateProject} disabled={isGenerating || !projectName.trim()} size="lg" className="px-8">
            {isGenerating ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Generating...
              </>
            ) : (
              <>
                <Download className="h-4 w-4 mr-2" />
                Generate & Download Project
              </>
            )}
          </Button>
        </div>

        {/* Instructions */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileCode className="h-5 w-5" />
              Getting Started
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 text-sm">
              <p>
                <strong>1.</strong> Extract the downloaded zip file
              </p>
              <p>
                <strong>2.</strong> Navigate to the project directory:{" "}
                <Badge className=" px-2 py-1 rounded">cd {projectName}</Badge>
              </p>
              <p>
                <strong>3.</strong> Install dependencies:{" "}
                <Badge className=" px-2 py-1 rounded">npm install</Badge>
              </p>
              <p>
                <strong>4.</strong> Copy <Badge className=" px-2 py-1 rounded">.env.example</Badge> to{" "}
                <Badge className=" px-2 py-1 rounded">.env</Badge> and configure your environment variables
              </p>
              <p>
                <strong>5.</strong> Start the development server:{" "}
                <Badge className="px-2 py-1 rounded">npm run dev</Badge>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

// Function to generate project files
function generateProjectFiles(config) {
  const { projectName, description, language, includeAuth, includeSwagger, includeCors, includeHelmet } = config
  const isTS = language === "typescript"
  const ext = isTS ? "ts" : "js"

  const files = {}

  // Package.json
  files["package.json"] = JSON.stringify(
    {
      name: projectName,
      version: "1.0.0",
      description,
      main: `app.${ext}`,
      scripts: {
        start: `node app.${ext}`,
        dev: isTS ? "ts-node-dev --respawn --transpile-only app.ts" : "nodemon app.js",
        ...(isTS && { build: "tsc", "start:prod": "node dist/app.js" }),
      },
      dependencies: {
        express: "^4.18.2",
        mongoose: "^8.0.0",
        dotenv: "^16.3.1",
        bcryptjs: "^2.4.3",
        jsonwebtoken: "^9.0.2",
        ...(includeAuth && {
          passport: "^0.7.0",
          "passport-local": "^1.0.0",
          "passport-jwt": "^4.0.1",
          "express-session": "^1.17.3",
        }),
        ...(includeCors && { cors: "^2.8.5" }),
        ...(includeHelmet && { helmet: "^7.1.0" }),
        ...(includeSwagger && {
          "swagger-jsdoc": "^6.2.8",
          "swagger-ui-express": "^5.0.0",
        }),
      },
      devDependencies: {
        nodemon: "^3.0.1",
        ...(isTS && {
          typescript: "^5.2.2",
          "@types/node": "^20.8.0",
          "@types/express": "^4.17.20",
          "@types/bcryptjs": "^2.4.6",
          "@types/jsonwebtoken": "^9.0.5",
          "ts-node-dev": "^2.0.0",
          ...(includeAuth && {
            "@types/passport": "^1.0.16",
            "@types/passport-local": "^1.0.38",
            "@types/passport-jwt": "^3.0.13",
            "@types/express-session": "^1.17.10",
          }),
          ...(includeCors && { "@types/cors": "^2.8.17" }),
          ...(includeSwagger && {
            "@types/swagger-jsdoc": "^6.0.4",
            "@types/swagger-ui-express": "^4.1.6",
          }),
        }),
      },
    },
    null,
    2,
  )

  // TypeScript config
  if (isTS) {
    files["tsconfig.json"] = JSON.stringify(
      {
        compilerOptions: {
          target: "ES2020",
          module: "commonjs",
          lib: ["ES2020"],
          outDir: "./dist",
          rootDir: "./",
          strict: true,
          esModuleInterop: true,
          skipLibCheck: true,
          forceConsistentCasingInFileNames: true,
          resolveJsonModule: true,
        },
        include: ["**/*"],
        exclude: ["node_modules", "dist"],
      },
      null,
      2,
    )
  }

  // Main app file
  files[`app.${ext}`] = generateAppFile(config)

  // Environment files
  files[".env.example"] = generateEnvExample(config)
  files[".gitignore"] = generateGitignore()

  // Config files
  files[`config/database.${ext}`] = generateDatabaseConfig(isTS)
  if (includeAuth) {
    files[`config/passport.${ext}`] = generatePassportConfig(isTS)
  }

  // Models
  files[`models/User.${ext}`] = generateUserModel(isTS)

  // Controllers
  files[`controllers/authController.${ext}`] = generateAuthController(isTS, includeAuth)
  files[`controllers/userController.${ext}`] = generateUserController(isTS)

  // Routes
  files[`routes/auth.${ext}`] = generateAuthRoutes(isTS, includeAuth)
  files[`routes/users.${ext}`] = generateUserRoutes(isTS)
  files[`routes/index.${ext}`] = generateIndexRoutes(isTS)

  // Middleware
  files[`middleware/auth.${ext}`] = generateAuthMiddleware(isTS, includeAuth)
  files[`middleware/errorHandler.${ext}`] = generateErrorHandler(isTS)

  // Utils - conditional based on language
  if (isTS) {
    // TypeScript versions
    files["utils/tryCatch.ts"] = generateTryCatchTS()
    files["utils/paginate.ts"] = generatePaginateTS()
  } else {
    // JavaScript versions (provided files)
    files["utils/tryCatch.js"] = `const tryGuard = (fn) => {
    return (req, res, next) => {
      Promise.resolve(fn(req, res, next)).catch(next);
    };
  };
  
  module.exports = tryGuard;`

    files["utils/paginate.js"] = `const paginate = async ({
    model,
    page = 1,
    limit = 10,
    searchFields = [],
    searchTerm = '',
    filters = {},
    projection = {},
    sort = { createdAt: -1 },
    populate=null
  }) => {
    const skip = (page - 1) * limit;
    // 🔍 Build search query (case-insensitive)
    let searchQuery = {};
    if (searchTerm && searchFields.length > 0) {
      searchQuery = {
        $or: searchFields.map(field => ({
          [field]: { $regex: decodeURIComponent(searchTerm), $options: 'i' }
        }))
      };
    }
  
    const query = { ...filters, ...searchQuery };

  let dbQuery = model.find(query, projection).sort(sort).skip(skip).limit(limit);

  if (populate) {
    // Support single or multiple populate fields
    if (Array.isArray(populate)) {
      populate.forEach(p => {
        dbQuery = dbQuery.populate(p);
      });
    } else {
      dbQuery = dbQuery.populate(populate);
    }
  }
  
    const [data, total] = await Promise.all([
      dbQuery,
      model.countDocuments(query)
    ]);
  
    const totalPages = Math.ceil(total / limit);
  
    return {
      page,
      limit,
      totalPages,
      totalItems: total,
      nextPage: page < totalPages ? page + 1 : null,
      prevPage: page > 1 ? page - 1 : null,
      data
    };
  };
  
  module.exports = paginate;`
  }

  function generateTryCatchTS() {
    return `import { Request, Response, NextFunction } from 'express';

type AsyncRequestHandler = (req: Request, res: Response, next: NextFunction) => Promise<any>;

const tryGuard = (fn: AsyncRequestHandler) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

export default tryGuard;`
  }

  function generatePaginateTS() {
    return `import { Model, Document, PopulateOptions } from 'mongoose';

interface PaginateOptions {
  model: Model<any>;
  page?: number;
  limit?: number;
  searchFields?: string[];
  searchTerm?: string;
  filters?: Record<string, any>;
  projection?: Record<string, any>;
  sort?: Record<string, any>;
  populate?: string | PopulateOptions | (string | PopulateOptions)[] | null;
}

interface PaginateResult<T = any> {
  page: number;
  limit: number;
  totalPages: number;
  totalItems: number;
  nextPage: number | null;
  prevPage: number | null;
  data: T[];
}

const paginate = async <T extends Document>({
  model,
  page = 1,
  limit = 10,
  searchFields = [],
  searchTerm = '',
  filters = {},
  projection = {},
  sort = { createdAt: -1 },
  populate = null
}: PaginateOptions): Promise<PaginateResult<T>> => {
  const skip = (page - 1) * limit;
  
  // 🔍 Build search query (case-insensitive)
  let searchQuery: Record<string, any> = {};
  if (searchTerm && searchFields.length > 0) {
    searchQuery = {
      $or: searchFields.map(field => ({
        [field]: { $regex: decodeURIComponent(searchTerm), $options: 'i' }
      }))
    };
  }

  const query = { ...filters, ...searchQuery };

  let dbQuery = model.find(query, projection).sort(sort).skip(skip).limit(limit);

  if (populate) {
    // Support single or multiple populate fields
    if (Array.isArray(populate)) {
      populate.forEach(p => {
        dbQuery = dbQuery.populate(p);
      });
    } else {
      dbQuery = dbQuery.populate(populate);
    }
  }

  const [data, total] = await Promise.all([
    dbQuery,
    model.countDocuments(query)
  ]);

  const totalPages = Math.ceil(total / limit);

  return {
    page,
    limit,
    totalPages,
    totalItems: total,
    nextPage: page < totalPages ? page + 1 : null,
    prevPage: page > 1 ? page - 1 : null,
    data
  };
};

export default paginate;`
  }

  // README
  files["README.md"] = generateReadme(config)

  return files
}

function generateAppFile(config) {
  const { language, includeAuth, includeSwagger, includeCors, includeHelmet } = config
  const isTS = language === "typescript"
  const ext = isTS ? "ts" : "js"

  return `${isTS ? "import express from 'express';\nimport dotenv from 'dotenv';" : "const express = require('express');\nrequire('dotenv').config();"}
${includeCors ? (isTS ? "import cors from 'cors';" : "const cors = require('cors');") : ""}
${includeHelmet ? (isTS ? "import helmet from 'helmet';" : "const helmet = require('helmet');") : ""}
${includeAuth ? (isTS ? "import session from 'express-session';\nimport passport from 'passport';" : "const session = require('express-session');\nconst passport = require('passport');") : ""}
${isTS ? "import './config/database';" : "require('./config/database');"}
${includeAuth ? (isTS ? "import './config/passport';" : "require('./config/passport');") : ""}
${isTS ? "import { errorHandler } from './middleware/errorHandler';" : "const { errorHandler } = require('./middleware/errorHandler');"}

// Routes
${isTS ? "import indexRoutes from './routes/index';\nimport authRoutes from './routes/auth';\nimport userRoutes from './routes/users';" : "const indexRoutes = require('./routes/index');\nconst authRoutes = require('./routes/auth');\nconst userRoutes = require('./routes/users');"}

${isTS ? "" : "dotenv.config();"}

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
${includeHelmet ? "app.use(helmet());" : ""}
${includeCors ? "app.use(cors());" : ""}
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

${
  includeAuth
    ? `// Session configuration
app.use(session({
  secret: process.env.SESSION_SECRET || 'your-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false } // Set to true in production with HTTPS
}));

// Passport middleware
app.use(passport.initialize());
app.use(passport.session());`
    : ""
}

${
  includeSwagger
    ? `// Swagger setup
${isTS ? "import swaggerJsdoc from 'swagger-jsdoc';\nimport swaggerUi from 'swagger-ui-express';" : "const swaggerJsdoc = require('swagger-jsdoc');\nconst swaggerUi = require('swagger-ui-express');"}

const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: '${config.projectName} API',
      version: '1.0.0',
      description: '${config.description}',
    },
    servers: [
      {
        url: \`http://localhost:\${PORT}\`,
        description: 'Development server',
      },
    ],
  },
  apis: ['./routes/*.${ext}'], // Path to the API docs
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));`
    : ""
}

// Routes
app.use('/', indexRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);

// Error handling middleware
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(\`Server is running on port \${PORT}\`);
  ${includeSwagger ? `console.log(\`Swagger docs available at http://localhost:\${PORT}/api-docs\`);` : ""}
});

${isTS ? "export default app;" : "module.exports = app;"}`
}

function generateEnvExample(config) {
  return `# Database
MONGODB_URI=mongodb://localhost:27017/${config.projectName}

# Server
PORT=3000
NODE_ENV=development

# JWT
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=7d

# Session
SESSION_SECRET=your-super-secret-session-key

# Other configurations
# Add your environment variables here`
}

function generateGitignore() {
  return `node_modules/
.env
.env.local
.env.development.local
.env.test.local
.env.production.local
npm-debug.log*
yarn-debug.log*
yarn-error.log*
dist/
build/
.DS_Store
*.log`
}

function generateDatabaseConfig(isTS) {
  return `${isTS ? "import mongoose from 'mongoose';" : "const mongoose = require('mongoose');"}

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI${isTS ? " as string" : ""});
    console.log(\`MongoDB Connected: \${conn.connection.host}\`);
  } catch (error) {
    console.error('Database connection error:', error);
    process.exit(1);
  }
};

connectDB();

${isTS ? "export default connectDB;" : "module.exports = connectDB;"}`
}

function generatePassportConfig(isTS) {
  return `${isTS ? "import passport from 'passport';\nimport { Strategy as LocalStrategy } from 'passport-local';\nimport { Strategy as JwtStrategy, ExtractJwt } from 'passport-jwt';\nimport bcrypt from 'bcryptjs';\nimport User from '../models/User';" : "const passport = require('passport');\nconst LocalStrategy = require('passport-local').Strategy;\nconst JwtStrategy = require('passport-jwt').Strategy;\nconst ExtractJwt = require('passport-jwt').ExtractJwt;\nconst bcrypt = require('bcryptjs');\nconst User = require('../models/User');"}

// Local Strategy
passport.use(new LocalStrategy(
  { usernameField: 'email' },
  async (email${isTS ? ": string" : ""}, password${isTS ? ": string" : ""}, done${isTS ? ": any" : ""}) => {
    try {
      const user = await User.findOne({ email });
      if (!user) {
        return done(null, false, { message: 'Invalid credentials' });
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return done(null, false, { message: 'Invalid credentials' });
      }

      return done(null, user);
    } catch (error) {
      return done(error);
    }
  }
));

// JWT Strategy
passport.use(new JwtStrategy({
  jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
  secretOrKey: process.env.JWT_SECRET
}, async (payload${isTS ? ": any" : ""}, done${isTS ? ": any" : ""}) => {
  try {
    const user = await User.findById(payload.id);
    if (user) {
      return done(null, user);
    }
    return done(null, false);
  } catch (error) {
    return done(error, false);
  }
}));

passport.serializeUser((user${isTS ? ": any" : ""}, done${isTS ? ": any" : ""}) => {
  done(null, user._id);
});

passport.deserializeUser(async (id${isTS ? ": string" : ""}, done${isTS ? ": any" : ""}) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (error) {
    done(error);
  }
});

${isTS ? "export default passport;" : "module.exports = passport;"}`
}

function generateUserModel(isTS) {
  return `${isTS ? "import mongoose, { Document, Schema } from 'mongoose';\nimport bcrypt from 'bcryptjs';" : "const mongoose = require('mongoose');\nconst bcrypt = require('bcryptjs');"}

${
  isTS
    ? `interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  role: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}`
    : ""
}

const userSchema = new ${isTS ? "Schema<IUser>" : "mongoose.Schema"}({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: [50, 'Name cannot be more than 50 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    match: [/^\\w+([\\.-]?\\w+)*@\\w+([\\.-]?\\w+)*(\\.\\w{2,3})+$/, 'Please enter a valid email']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters']
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user'
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error${isTS ? " as any" : ""});
  }
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword${isTS ? ": string" : ""}) {
  return bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model${isTS ? "<IUser>" : ""}('User', userSchema);

${isTS ? "export default User;\nexport { IUser };" : "module.exports = User;"}`
}

function generateAuthController(isTS, includeAuth) {
  if (!includeAuth) {
    return `${isTS ? "import { Request, Response } from 'express';" : ""}

const authController = {
  // Authentication not enabled
  info: (req${isTS ? ": Request" : ""}, res${isTS ? ": Response" : ""}) => {
    res.json({ message: 'Authentication is not enabled in this project' });
  }
};

${isTS ? "export default authController;" : "module.exports = authController;"}`
  }

  return `${isTS ? "import { Request, Response } from 'express';\nimport jwt from 'jsonwebtoken';\nimport passport from 'passport';\nimport User from '../models/User';\nimport tryGuard from '../utils/tryCatch';" : "const jwt = require('jsonwebtoken');\nconst passport = require('passport');\nconst User = require('../models/User');\nconst tryGuard = require('../utils/tryCatch');"}

const generateToken = (userId${isTS ? ": string" : ""}) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET${isTS ? " as string" : ""}, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });
};

const authController = {
  // Register user
  register: tryGuard(async (req${isTS ? ": Request" : ""}, res${isTS ? ": Response" : ""}) => {
    const { name, email, password } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Create new user
    const user = new User({ name, email, password });
    await user.save();

    // Generate token
    const token = generateToken(user._id);

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  }),

  // Login user
  login: tryGuard(async (req${isTS ? ": Request" : ""}, res${isTS ? ": Response" : ""}) => {
    passport.authenticate('local', { session: false }, (err${isTS ? ": any" : ""}, user${isTS ? ": any" : ""}, info${isTS ? ": any" : ""}) => {
      if (err) {
        return res.status(500).json({ message: 'Authentication error' });
      }
      if (!user) {
        return res.status(401).json({ message: info.message || 'Invalid credentials' });
      }

      // Generate token
      const token = generateToken(user._id);

      res.json({
        message: 'Login successful',
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      });
    })(req, res);
  }),

  // Get current user
  getMe: tryGuard(async (req${isTS ? ": Request" : ""}, res${isTS ? ": Response" : ""}) => {
    const user = req.user;
    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  })
};

${isTS ? "export default authController;" : "module.exports = authController;"}`
}

function generateUserController(isTS) {
  return `${isTS ? "import { Request, Response } from 'express';\nimport User from '../models/User';\nimport tryGuard from '../utils/tryCatch';\nimport paginate from '../utils/paginate';" : "const User = require('../models/User');\nconst tryGuard = require('../utils/tryCatch');\nconst paginate = require('../utils/paginate');"}

const userController = {
  // Get all users with pagination
  getUsers: tryGuard(async (req${isTS ? ": Request" : ""}, res${isTS ? ": Response" : ""}) => {
    const { page = 1, limit = 10, search = '' } = req.query;

    const result = await paginate({
      model: User,
      page: parseInt(page${isTS ? " as string" : ""}),
      limit: parseInt(limit${isTS ? " as string" : ""}),
      searchFields: ['name', 'email'],
      searchTerm: search${isTS ? " as string" : ""},
      projection: { password: 0 }, // Exclude password
      sort: { createdAt: -1 }
    });

    res.json(result);
  }),

  // Get user by ID
  getUserById: tryGuard(async (req${isTS ? ": Request" : ""}, res${isTS ? ": Response" : ""}) => {
    const { id } = req.params;
    
    const user = await User.findById(id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ user });
  }),

  // Update user
  updateUser: tryGuard(async (req${isTS ? ": Request" : ""}, res${isTS ? ": Response" : ""}) => {
    const { id } = req.params;
    const { name, email, role, isActive } = req.body;

    const user = await User.findByIdAndUpdate(
      id,
      { name, email, role, isActive },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ message: 'User updated successfully', user });
  }),

  // Delete user
  deleteUser: tryGuard(async (req${isTS ? ": Request" : ""}, res${isTS ? ": Response" : ""}) => {
    const { id } = req.params;

    const user = await User.findByIdAndDelete(id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ message: 'User deleted successfully' });
  })
};

${isTS ? "export default userController;" : "module.exports = userController;"}`
}

function generateAuthRoutes(isTS, includeAuth) {
  return `${isTS ? "import express from 'express';\nimport authController from '../controllers/authController';" : "const express = require('express');\nconst authController = require('../controllers/authController');"}
${includeAuth ? (isTS ? "import { authenticateJWT } from '../middleware/auth';" : "const { authenticateJWT } = require('../middleware/auth');") : ""}

const router = express.Router();

${
  includeAuth
    ? `/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Register a new user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - password
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       201:
 *         description: User registered successfully
 *       400:
 *         description: User already exists
 */
router.post('/register', authController.register);

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Login user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Login successful
 *       401:
 *         description: Invalid credentials
 */
router.post('/login', authController.login);

/**
 * @swagger
 * /api/auth/me:
 *   get:
 *     summary: Get current user
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Current user data
 *       401:
 *         description: Unauthorized
 */
router.get('/me', authenticateJWT, authController.getMe);`
    : `router.get('/info', authController.info);`
}

${isTS ? "export default router;" : "module.exports = router;"}`
}

function generateUserRoutes(isTS) {
  return `${isTS ? "import express from 'express';\nimport userController from '../controllers/userController';" : "const express = require('express');\nconst userController = require('../controllers/userController');"}

const router = express.Router();

/**
 * @swagger
 * /api/users:
 *   get:
 *     summary: Get all users with pagination
 *     tags: [Users]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         description: Number of items per page
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search term
 *     responses:
 *       200:
 *         description: List of users
 */
router.get('/', userController.getUsers);

/**
 * @swagger
 * /api/users/{id}:
 *   get:
 *     summary: Get user by ID
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: User data
 *       404:
 *         description: User not found
 */
router.get('/:id', userController.getUserById);

/**
 * @swagger
 * /api/users/{id}:
 *   put:
 *     summary: Update user
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *               role:
 *                 type: string
 *               isActive:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: User updated successfully
 *       404:
 *         description: User not found
 */
router.put('/:id', userController.updateUser);

/**
 * @swagger
 * /api/users/{id}:
 *   delete:
 *     summary: Delete user
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: User deleted successfully
 *       404:
 *         description: User not found
 */
router.delete('/:id', userController.deleteUser);

${isTS ? "export default router;" : "module.exports = router;"}`
}

function generateIndexRoutes(isTS) {
  return `${isTS ? "import express from 'express';" : "const express = require('express');"}

const router = express.Router();

/**
 * @swagger
 * /:
 *   get:
 *     summary: API health check
 *     tags: [General]
 *     responses:
 *       200:
 *         description: API is running
 */
router.get('/', (req${isTS ? ": express.Request" : ""}, res${isTS ? ": express.Response" : ""}) => {
  res.json({
    message: 'API is running!',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

/**
 * @swagger
 * /health:
 *   get:
 *     summary: Health check endpoint
 *     tags: [General]
 *     responses:
 *       200:
 *         description: Service is healthy
 */
router.get('/health', (req${isTS ? ": express.Request" : ""}, res${isTS ? ": express.Response" : ""}) => {
  res.json({
    status: 'OK',
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

${isTS ? "export default router;" : "module.exports = router;"}`
}

function generateAuthMiddleware(isTS, includeAuth) {
  if (!includeAuth) {
    return `const authMiddleware = {
  authenticateJWT: (req${isTS ? ": any" : ""}, res${isTS ? ": any" : ""}, next${isTS ? ": any" : ""}) => {
    res.status(501).json({ message: 'Authentication not enabled' });
  }
};

${isTS ? "export const { authenticateJWT } = authMiddleware;" : "module.exports = authMiddleware;"}`
  }

  return `${isTS ? "import passport from 'passport';\nimport { Request, Response, NextFunction } from 'express';" : "const passport = require('passport');"}

const authenticateJWT = (req${isTS ? ": Request" : ""}, res${isTS ? ": Response" : ""}, next${isTS ? ": NextFunction" : ""}) => {
  passport.authenticate('jwt', { session: false }, (err${isTS ? ": any" : ""}, user${isTS ? ": any" : ""}) => {
    if (err) {
      return res.status(500).json({ message: 'Authentication error' });
    }
    if (!user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    req.user = user;
    next();
  })(req, res, next);
};

const requireRole = (roles${isTS ? ": string[]" : ""}) => {
  return (req${isTS ? ": Request" : ""}, res${isTS ? ": Response" : ""}, next${isTS ? ": NextFunction" : ""}) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    
    next();
  };
};

${isTS ? "export { authenticateJWT, requireRole };" : "module.exports = { authenticateJWT, requireRole };"}`
}

function generateErrorHandler(isTS) {
  return `${isTS ? "import { Request, Response, NextFunction } from 'express';" : ""}

const errorHandler = (err${isTS ? ": any" : ""}, req${isTS ? ": Request" : ""}, res${isTS ? ": Response" : ""}, next${isTS ? ": NextFunction" : ""}) => {
  console.error(err.stack);

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e${isTS ? ": any" : ""}) => e.message);
    return res.status(400).json({
      message: 'Validation Error',
      errors
    });
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return res.status(400).json({
      message: \`\${field} already exists\`
    });
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      message: 'Invalid token'
    });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      message: 'Token expired'
    });
  }

  // Default error
  res.status(err.status || 500).json({
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

${isTS ? "export { errorHandler };" : "module.exports = { errorHandler };"}`
}

function generateReadme(config) {
  const { projectName, description, language, includeAuth, includeSwagger } = config
  const isTS = language === "typescript"

  return `# ${projectName}

${description}

## Features

- ✅ Express.js server with ${language === "typescript" ? "TypeScript" : "JavaScript"}
- ✅ MongoDB with Mongoose ODM
- ✅ MVC Architecture
- ✅ Environment configuration with dotenv
${includeAuth ? "- ✅ Authentication with Passport.js (Local & JWT strategies)" : ""}
${includeSwagger ? "- ✅ API documentation with Swagger" : ""}
- ✅ Error handling middleware
- ✅ Pagination utility
- ✅ Try-catch wrapper utility
- ✅ CORS support
- ✅ Security headers with Helmet

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

### Installation

1. Extract the project files
2. Navigate to the project directory:
   \`\`\`bash
   cd ${projectName}
   \`\`\`

3. Install dependencies:
   \`\`\`bash
   npm install
   \`\`\`

4. Create environment file:
   \`\`\`bash
   cp .env.example .env
   \`\`\`

5. Update the \`.env\` file with your configuration:
   \`\`\`
   MONGODB_URI=mongodb://localhost:27017/${projectName}
   JWT_SECRET=your-super-secret-jwt-key
   SESSION_SECRET=your-super-secret-session-key
   PORT=3000
   \`\`\`

6. Start the development server:
   \`\`\`bash
   npm run dev
   \`\`\`

${
  isTS
    ? `### TypeScript Build

To build the TypeScript project:
\`\`\`bash
npm run build
\`\`\`

To run the built project:
\`\`\`bash
npm run start:prod
\`\`\`
`
    : ""
}

## API Endpoints

### General
- \`GET /\` - API health check
- \`GET /health\` - Health check endpoint

${
  includeAuth
    ? `### Authentication
- \`POST /api/auth/register\` - Register a new user
- \`POST /api/auth/login\` - Login user
- \`GET /api/auth/me\` - Get current user (requires authentication)`
    : ""
}

### Users
- \`GET /api/users\` - Get all users with pagination
- \`GET /api/users/:id\` - Get user by ID
- \`PUT /api/users/:id\` - Update user
- \`DELETE /api/users/:id\` - Delete user

${
  includeSwagger
    ? `## API Documentation

Once the server is running, you can access the Swagger documentation at:
\`http://localhost:3000/api-docs\`
`
    : ""
}

## Project Structure

\`\`\`
${projectName}/
├── config/
│   ├── database.${isTS ? "ts" : "js"}      # Database configuration
${includeAuth ? `│   └── passport.${isTS ? "ts" : "js"}      # Passport.js configuration` : ""}
├── controllers/
│   ├── authController.${isTS ? "ts" : "js"} # Authentication controller
│   └── userController.${isTS ? "ts" : "js"} # User controller
├── middleware/
│   ├── auth.${isTS ? "ts" : "js"}          # Authentication middleware
│   └── errorHandler.${isTS ? "ts" : "js"}  # Error handling middleware
├── models/
│   └── User.${isTS ? "ts" : "js"}          # User model
├── routes/
│   ├── auth.${isTS ? "ts" : "js"}          # Authentication routes
│   ├── users.${isTS ? "ts" : "js"}         # User routes
│   └── index.${isTS ? "ts" : "js"}         # Main routes
├── utils/
│   ├── tryCatch.js     # Try-catch wrapper utility
│   └── paginate.js     # Pagination utility
├── .env.example        # Environment variables example
├── .gitignore         # Git ignore file
├── app.${isTS ? "ts" : "js"}              # Main application file
├── package.json       # Dependencies and scripts
${isTS ? "├── tsconfig.json      # TypeScript configuration" : ""}
└── README.md          # This file
\`\`\`

## Utilities

### tryCatch.js
A wrapper function for handling async errors in Express routes:
\`\`\`javascript
const tryGuard = require('./utils/tryCatch');

router.get('/users', tryGuard(async (req, res) => {
  // Your async code here
}));
\`\`\`

### paginate.js
A utility for paginating MongoDB queries:
\`\`\`javascript
const paginate = require('./utils/paginate');

const result = await paginate({
  model: User,
  page: 1,
  limit: 10,
  searchFields: ['name', 'email'],
  searchTerm: 'john',
  filters: { isActive: true },
  sort: { createdAt: -1 }
});
\`\`\`

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| \`MONGODB_URI\` | MongoDB connection string | \`mongodb://localhost:27017/${projectName}\` |
| \`PORT\` | Server port | \`3000\` |
| \`NODE_ENV\` | Environment mode | \`development\` |
| \`JWT_SECRET\` | JWT secret key | Required |
| \`JWT_EXPIRES_IN\` | JWT expiration time | \`7d\` |
| \`SESSION_SECRET\` | Session secret key | Required |

## Contributing

1. Fork the repository
2. Create your feature branch (\`git checkout -b feature/amazing-feature\`)
3. Commit your changes (\`git commit -m 'Add some amazing feature'\`)
4. Push to the branch (\`git push origin feature/amazing-feature\`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.
`
}
