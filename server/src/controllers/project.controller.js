import prisma from '../../lib/prisma';
import openai from '../configs/openAi';
import { finishGeneration, isGenerationActive, isGenerationStopRequested, requestGenerationStop, startGeneration, } from '../utils/generation-state';
// [1] Make Revision
export const makeRevision = async (req, res) => {
    const userId = req.userId;
    try {
        const { projectId } = req.params;
        const { message } = req.body;
        const user = await prisma.user.findUnique({
            where: { id: userId },
        });
        if (!user || !userId) {
            return res.status(404).json({ message: 'Unauthorized User' });
        }
        if (user.credits < 5) {
            return res.status(403).json({ message: 'add more credits to make changes' });
        }
        if (!message || message.trim() === '') {
            return res.status(400).json({ message: 'Please provide a message' });
        }
        const currentProject = await prisma.websiteProject.findFirst({
            where: {
                id: projectId,
                userId,
            },
            include: {
                versions: true,
            },
        });
        if (!currentProject) {
            return res.status(404).json({ message: 'Project not found' });
        }
        if (!startGeneration(projectId)) {
            return res.status(409).json({ message: 'A generation is already in progress' });
        }
        await prisma.conversation.create({
            data: {
                role: 'user',
                content: message,
                projectId: projectId,
            },
        });
        res.json({ message: 'Revision generation started' });
        void (async () => {
            try {
                if (isGenerationStopRequested(projectId)) {
                    await prisma.conversation.create({
                        data: {
                            role: 'assistant',
                            content: 'Generation stopped by user.',
                            projectId: projectId,
                        },
                    });
                    return;
                }
                const promptEnhanceResponse = await openai.chat.completions.create({
                    model: 'z-ai/glm-4.5-air:free',
                    messages: [
                        {
                            role: 'system',
                            content: `
              You are a prompt enhancement specialist. The user wants to make changes to their website. Enhance their request to be more specific and actionable for a web developer.

                  Enhance this by:
                  1. Being specific about what elements to change
                  2. Mentioning design details (colors, spacing, sizes)
                  3. Clarifying the desired outcome
                  4. Using clear technical terms
                      
              Return ONLY the enhanced request, nothing else. Keep it concise (1-2 sentences).`,
                        },
                        {
                            role: 'user',
                            content: `User's request: ${message}`,
                        },
                    ],
                });
                const enhancedPrompt = promptEnhanceResponse?.choices?.[0]?.message?.content || message;
                await prisma.conversation.create({
                    data: {
                        role: 'assistant',
                        content: `I've enhanced your prompt to ${enhancedPrompt}`,
                        projectId: projectId,
                    },
                });
                await prisma.conversation.create({
                    data: {
                        role: 'assistant',
                        content: 'Now generating your website...',
                        projectId: projectId,
                    },
                });
                const codeGenerationResponse = await openai.chat.completions.create({
                    model: 'z-ai/glm-4.5-air:free',
                    messages: [
                        {
                            role: 'system',
                            content: `
              You are an expert web developer. 

              CRITICAL REQUIREMENTS:
              - Return ONLY the complete updated HTML code with the requested changes.
              - Use Tailwind CSS for ALL styling (NO custom CSS).
              - Use Tailwind utility classes for all styling changes.
              - Include all JavaScript in <script> tags before closing </body>
              - Make sure it's a complete, standalone HTML document with Tailwind CSS
              - Return the HTML Code Only, nothing else
              
              Apply the requested changes while maintaining the Tailwind CSS styling approach.`,
                        },
                        {
                            role: 'user',
                            content: `User's request : "${currentProject.current_code}" The user wants this change : "${enhancedPrompt}" `,
                        },
                    ],
                });
                const code = codeGenerationResponse?.choices?.[0]?.message?.content || '';
                if (isGenerationStopRequested(projectId)) {
                    await prisma.conversation.create({
                        data: {
                            role: 'assistant',
                            content: 'Generation stopped by user.',
                            projectId: projectId,
                        },
                    });
                    return;
                }
                if (!code) {
                    await prisma.conversation.create({
                        data: {
                            role: 'assistant',
                            content: `Unable to generate code , please try again later`,
                            projectId: projectId,
                        },
                    });
                    return;
                }
                const cleanedCode = code
                    .replace(/```[a-z]*\n?/gi, '')
                    .replace(/```$/g, '')
                    .trim();
                // create version for the model
                const version = await prisma.version.create({
                    data: {
                        code: cleanedCode,
                        description: 'Change made',
                        projectId: projectId,
                    },
                });
                await prisma.conversation.create({
                    data: {
                        role: 'assistant',
                        content: `I've created your website. You can now preview it and request any changes you want.`,
                        projectId: projectId,
                    },
                });
                await prisma.websiteProject.update({
                    where: { id: projectId },
                    data: {
                        current_code: cleanedCode,
                        current_version_index: version.id,
                    },
                });
                // Deduct credits only after successful revision output is saved.
                await prisma.user.update({
                    where: {
                        id: userId,
                    },
                    data: {
                        credits: {
                            decrement: 5,
                        },
                    },
                });
            }
            catch (error) {
                console.log(error.code || error.message);
                await prisma.conversation.create({
                    data: {
                        role: 'assistant',
                        content: 'Generation failed. Please try again.',
                        projectId: projectId,
                    },
                });
            }
            finally {
                if (isGenerationActive(projectId)) {
                    finishGeneration(projectId);
                }
            }
        })();
    }
    catch (error) {
        console.log(error.code || error.message);
        return res.status(500).json({ message: error.code || error.message });
    }
};
// [2] Rollback to a specific version
export const rollbackToVersion = async (req, res) => {
    try {
        const userId = req.userId;
        if (!userId) {
            return res.status(401).json({ message: 'Unauthorized User' });
        }
        const { projectId, versionId } = req.params;
        const project = await prisma.websiteProject.findFirst({
            where: { id: projectId, userId },
            include: { versions: true },
        });
        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }
        const version = project.versions.find((v) => v.id === versionId);
        if (!version) {
            return res.status(404).json({ message: 'Version not found' });
        }
        await prisma.websiteProject.update({
            where: { id: projectId },
            data: {
                current_code: version.code,
                current_version_index: version.id,
            },
        });
        await prisma.conversation.create({
            data: {
                role: 'assistant',
                content: `Rolled back to version ${version.id}`,
                projectId: projectId,
            },
        });
        res.json({ message: `Rolled back to version ${version.id}` });
    }
    catch (error) {
        console.log(error.code || error.message);
        return res.status(500).json({ message: error.code || error.message });
    }
};
// [3] Delete the version
export const deleteProject = async (req, res) => {
    try {
        const userId = req.userId;
        const { projectId } = req.params;
        if (!userId) {
            return res.status(401).json({ message: 'Unauthorized User' });
        }
        const project = await prisma.websiteProject.findFirst({
            where: { id: projectId, userId },
        });
        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }
        await prisma.websiteProject.delete({
            where: { id: project.id },
        });
        res.json({ message: 'Project Delete successfully' });
    }
    catch (error) {
        console.log(error.code || error.message);
        return res.status(500).json({ message: error.code || error.message });
    }
};
// [4] Get project code for preview
export const getProjectPreview = async (req, res) => {
    try {
        const userId = req.userId;
        const { projectId } = req.params;
        if (!userId) {
            return res.status(401).json({ message: 'Unauthorized User' });
        }
        const project = await prisma.websiteProject.findFirst({
            where: { id: projectId, userId },
            include: { versions: true },
        });
        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }
        res.json({ project });
    }
    catch (error) {
        console.log(error.code || error.message);
        return res.status(500).json({ message: error.code || error.message });
    }
};
// [5] Get Published Projects
export const getPublishedProject = async (req, res) => {
    try {
        const projects = await prisma.websiteProject.findMany({
            where: { isPublished: true },
            include: { user: true },
        });
        res.json({ projects });
    }
    catch (error) {
        console.log(error.code || error.message);
        return res.status(500).json({ message: error.code || error.message });
    }
};
// [6] Get Project By Id
export const getProjectById = async (req, res) => {
    try {
        const { projectId } = req.params;
        const project = await prisma.websiteProject.findFirst({
            where: { id: projectId },
        });
        if (!project || project.isPublished === false || !project?.current_code) {
            return res.status(404).json({ message: 'Project not found' });
        }
        res.json({ code: project.current_code });
    }
    catch (error) {
        console.log(error.code || error.message);
        return res.status(500).json({ message: error.code || error.message });
    }
};
// [7] Save Project
export const saveProjectCode = async (req, res) => {
    try {
        const userId = req.userId;
        const { projectId } = req.params;
        const { code } = req.body;
        if (!userId) {
            return res.status(401).json({ message: 'Unauthorized User' });
        }
        if (!code) {
            return res.status(401).json({ message: 'Code is required' });
        }
        const project = await prisma.websiteProject.findFirst({
            where: { id: projectId, userId },
        });
        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }
        await prisma.websiteProject.update({
            where: { id: projectId },
            data: { current_code: code, current_version_index: '' },
        });
        res.json({ message: 'Project saved successfully' });
    }
    catch (error) {
        console.log(error.code || error.message);
        return res.status(500).json({ message: error.code || error.message });
    }
};
// [8] Stop AI Generation
export const stopGeneration = async (req, res) => {
    try {
        const userId = req.userId;
        const { projectId } = req.params;
        if (!userId) {
            return res.status(401).json({ message: 'Unauthorized User' });
        }
        const project = await prisma.websiteProject.findFirst({
            where: { id: projectId, userId },
        });
        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }
        const stopped = requestGenerationStop(projectId);
        if (!stopped) {
            return res.status(400).json({ message: 'No active generation to stop' });
        }
        return res.json({ message: 'Stop requested successfully' });
    }
    catch (error) {
        console.log(error.code || error.message);
        return res.status(500).json({ message: error.code || error.message });
    }
};
