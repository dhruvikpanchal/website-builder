/* eslint-disable react-hooks/set-state-in-effect */
import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import Sidebar from '../components/Sidebar.tsx';
import ProjectPreview, { type ProjectPreviewRef } from '../components/ProjectPreview.tsx';
import type { Project } from '../types';
import {
  Loader2Icon,
  MessageSquareIcon,
  XIcon,
  Smartphone,
  TabletIcon,
  LaptopIcon,
  EyeIcon,
  EyeOffIcon,
  SaveIcon,
  FullscreenIcon,
  ArrowBigDownDashIcon,
} from 'lucide-react';
import { getUserProject, togglePublish as togglePublishService } from '../services/user.service.ts';
import { saveProjectCode } from '../services/project.service.ts';
import { toast } from 'sonner';
import { authClient } from '@/lib/auth-client.ts';

function Projects() {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();

  const { data: session, isPending } = authClient.useSession();

  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [
    isSaving,
    setIsSaving
  ] = useState(false);

  const [isGenerating, setIsGenerating] = useState(true);
  const [device, setDevice] = useState<'desktop' | 'tablet' | 'phone'>('desktop');

  const previewRef = useRef<ProjectPreviewRef>(null);

  const fetchProject = async () => {
    try {
      if (!projectId) return toast.error('Project ID is required');
      const data = await getUserProject(projectId as string);

      if (!data) {
        toast.error("Project not found");
        return;
      }
  
      setProject(data.project);
      setIsGenerating(Boolean(data.isGenerating));
    } catch (error: any) {
      toast.error(error?.response?.data?.message || error.message);
      console.log(error);
    }
    finally {
      setLoading(false);
    }
  };

  const saveProject = async () => {
    try {
      if (!project?.id) return;
      const code = previewRef.current?.getCode() || project.current_code;
      if (!code) return toast.error('No code available to save');

      setIsSaving(true);
      const res = await saveProjectCode(project.id, code);
      toast.success(res?.message || 'Project saved successfully');
      await fetchProject();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || error.message);
    } finally {
      setIsSaving(false);
    }
  };

  // download code (index.html)
  const downloadCode = async () => {
    const code = previewRef.current?.getCode() || project?.current_code;
    if (!code) {
      if (isGenerating) {
        return;
      }
      return;
    }

    const element = document.createElement('a');
    const file = new Blob([code], { type: 'text/html' });
    element.href = URL.createObjectURL(file);
    element.download = 'index.html';
    document.body.appendChild(element);
    element.click();
  };

  const togglePublish = async () => {
    try {
      if (!project?.id) return;
      const res = await togglePublishService(project.id);
      setProject({
        ...project,
        isPublished: !project.isPublished,
      });
      toast.success(res?.message || 'Project publish status updated');
    } catch (error: any) {
      toast.error(error?.response?.data?.message || error.message);
    }
  };

  useEffect(() => {
    if (session?.user) {
      fetchProject();
    } else if (!isPending && !session?.user) {
      navigate('/');
      toast('Please Login to Continue');
    }
  }, [session?.user]);

  useEffect(() => {
    if (project && isGenerating) {
      const intervalId = setInterval(fetchProject, 10000);
      return () => clearInterval(intervalId);
    }
  }, [project, isGenerating]);

  if (loading) {
    return (
      <>
        <div className="flex items-center justify-center h-screen">
          <Loader2Icon className="size-7 animate-spin text-(--text-indigo-200)" />
        </div>
      </>
    );
  }

  return project ? (
    <div className="flex flex-col h-screen w-full bg-gray-900 text-white">
      {/* builder navbar */}
      <div className="flex max-sm:flex-col sm:items-center gap-4 px-4 py-2 no-scrollbar border-gray-800 border-b ">
        {/* left */}
        <div className="flex items-center gap-2 sm:min-w-90 text-nowrap">
          <img
            src="/favicon.svg"
            alt="logo"
            className="h-6 cursor-pointer "
            onClick={() => navigate('/')}
          />
          <div className="max-w-64 sm:max-w-xs">
            <p className="text-xs text-gray-400 capitalize truncate">{project.name}</p>
            <p className="text-xs text-gray-400 -mt-0.5">Previewing last saved version</p>
          </div>
          <div className="sm:hidden flex-1 flex justify-end">
            {isMenuOpen ? (
              <MessageSquareIcon
                className="size-6 cursor-pointer"
                onClick={() => setIsMenuOpen(false)}
              />
            ) : (
              <XIcon
                className="size-6 cursor-pointer"
                onClick={() => setIsMenuOpen(true)}
              />
            )}
          </div>
        </div>

        {/* middle */}
        <div className="hidden sm:flex gap-2 bg-gray-950 p-1.5 rounded-md">
          <Smartphone
            className={`size-6 p-1 rounded cursor-pointer ${device === 'phone' ? 'bg-gray-700' : ''}`}
            onClick={() => setDevice('phone')}
          />
          <TabletIcon
            className={`size-6 p-1 rounded cursor-pointer ${device === 'tablet' ? 'bg-gray-700' : ''}`}
            onClick={() => setDevice('tablet')}
          />
          <LaptopIcon
            className={`size-6 p-1 rounded cursor-pointer ${device === 'desktop' ? 'bg-gray-700' : ''}`}
            onClick={() => setDevice('desktop')}
          />
        </div>

        {/* right */}
        <div className="flex items-center justify-end gap-3 flex-1 text-xs sm:text-sm">
          <button
            onClick={saveProject}
            disabled={isSaving}
            className="max-sm:hidden bg-gray-800 hover:bg-gray-700 text-white px-3.5 py-1 flex items-center gap-2 rounded sm:rounded-sm transition-colors border border-gray-700"
          >
            {isSaving ? (
              <Loader2Icon size={16} className="animate-spin" />
            ) : (
              <>
                <SaveIcon size={16} />
                Save
              </>
            )}
          </button>

          <Link
            target="_blank"
            to={`/preview/${project.id}`}
            className="flex items-center gap-2 px-4 py-1 rounded sm:rounded-sm border border-gray-700 hover:border-gray-500 transition-colors"
          >
            <FullscreenIcon size={16} />
            Preview
          </Link>

          <button
            onClick={downloadCode}
            className="bg-linear-to-br from-blue-700 to-blue-600 hover:from-blue-600 hover:to-blue-500 text-white px-3.5 py-1 flex items-center gap-2 rounded sm:rounded-sm transition-colors"
          >
            <ArrowBigDownDashIcon size={16} /> Download
          </button>

          <button
            onClick={togglePublish}
            className="bg-linear-to-br from-blue-700 to-blue-600 hover:from-blue-600 hover:to-blue-500 text-white px-3.5 py-1 flex items-center gap-2 rounded sm:rounded-sm transition-colors"
          >
            {project.isPublished ? <EyeOffIcon size={16} /> : <EyeIcon size={16} />}
            {project.isPublished ? 'Unpublish' : 'Publish'}
          </button>
        </div>
      </div>
      <div className="flex-1 flex overflow-auto">
        <Sidebar
          isMenuOpen={isMenuOpen}
          project={project}
          setProject={setProject}
          isGenerating={isGenerating}
          setIsGenerating={setIsGenerating}
        />
        <div className="flex-1 p-1">
          <ProjectPreview
            ref={previewRef}
            project={project}
            isGenerating={isGenerating}
            device={device}
            showEditorPanel={true}
          />
        </div>
      </div>
    </div>
  ) : (
    <div className="flex items-center justify-center h-screen">
      <p className="text-2xl font-medium text-(--text-gray-300)">
        Unable to load Project!
      </p>
    </div>
  );
}

export default Projects;
