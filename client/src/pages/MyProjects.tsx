import { useEffect, useState } from 'react';
import type { Project } from '../types/index.ts';
import { Loader2Icon, PlusIcon, TrashIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { getAllUserProjects } from '../services/user.service.ts';
import { deleteProject } from '../services/project.service.ts';
import { authClient } from '@/lib/auth-client';
import { sanitizePreviewHtml } from '../utils/sanitizePreview.ts';

const MyProjects = () => {
  const { data: session, isPending } = authClient.useSession();
  const [loading, setLoading] = useState(true);
  const [projects, setProjects] = useState<Project[]>([]);
  const navigate = useNavigate();

  const fetchProjects = async () => {
    try {
      const data = await getAllUserProjects();

      console.log('API response:', data);

      if (data?.projects) {
        setProjects(data.projects);
      } else {
        setProjects([]);
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.message || error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProject = async (projectId: string) => {
    try {
      const confirm = window.confirm('Are you sure you want to delete this project?');
      if (!confirm) return;

      setLoading(true);

      const data = await deleteProject(projectId);

      console.log(data);
      toast.success(data.message);
      fetchProjects();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (session?.user && !isPending) {
      fetchProjects();
    } else if (!isPending && !session?.user) {
      navigate('/');
      toast('Please login to continue');
    }
  }, []);

  return (
    <div className="px-4 md:px-16 lg:px-24 xl:px-32">
      {loading ? (
        <div className="flex items-center justify-center h-[80vh]">
          <Loader2Icon className="size-7 animate-spin text-(--text-indigo-200) " />
        </div>
      ) : projects?.length > 0 ? (
        <div className="py-10 min-h-[80vh]">
          <div className="flex items-center justify-between mb-12">
            <h1 className="text-2xl font-medium text-(--text-white)">My Project</h1>
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-2 text-(--text-white) px-3 sm:px-6 py-1 sm:py-2 rounded bg-linear-to-br from-(--indigo-500) to-(--indigo-600) hover:opacity-90 active:scale-95 transition-all"
            >
              <PlusIcon size={18} />
              Create New
            </button>
          </div>

          <div className="flex flex-wrap gap-3.5">
            {projects.map((project) => (
              <div
                onClick={() => navigate(`/projects/${project.id}`)}
                key={project.id}
                className="relative group w-72 max-sm:mx-auto cursor-pointer bg-(--bg-gray-900-60) border border-(--bd-gray-700) rounded-lg overflow-hidden shadow-md group hover:shadow-(--indigo-700-30) hover:border-(--bd-indigo-800-80) transition-all duration-300"
              >
                {/* Desktop-like Mini preview */}
                <div className="relative w-full h-40 bg-(--bg-gray-900) overflow-hidden border-b border-(--bd-gray-800)">
                  {project.current_code ? (
                    <iframe
                      sandbox="allow-scripts"
                      srcDoc={sanitizePreviewHtml(project.current_code)}
                      className="absolute top-0 left-0 w-[1200px] h-[800px] origin-top-left pointer-events-none"
                      style={{ transform: 'scale(0.25)' }}
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full text-(--text-grey-500)">
                      <p>No Preview</p>
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="p-4 text-(--text-white) bg-linear-180 from-(--transparent) group-hover:from-(--indigo-950) to-(--transparent) transition-colors">
                  <div className="flex flex-col items-start justify-between">
                    <div className="flex flex-row justify-between w-full">
                      <h2 className="text-lg font-medium line-clamp-2">{project.name}</h2>
                      <button className="w-fit h-fit px-2.5 py-0.5 mt-1 ml-2 text-xs bg-(--bg-gray-800) border border-(--bd-gray-700) rounded-full ">
                        Website
                      </button>
                    </div>
                    <p className="text-(--text-grey-500) mt-1 text-sm line-clamp-2">
                      {project.initial_prompt}
                    </p>
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                      }}
                      className="flex justify-between items-center mt-6 w-full"
                    >
                      <div className="flex flex-row justify-between w-full">
                        <span className="text-xs text-(--text-grey-500)">
                          {new Date(project.createdAt).toLocaleDateString()}
                        </span>
                        <div className="flex gap-3 text-(--text-white) text-sm">
                          <button
                            onClick={() => navigate(`/preview/${project.id}`)}
                            className="px-3 py-1.5 bg-white/10 hover:bg-white/15 rounded-md transition-all"
                          >
                            Preview
                          </button>
                          <button
                            onClick={() => navigate(`/projects/${project.id}`)}
                            className="px-3 py-1.5 bg-white/10 hover:bg-white/15 rounded-md transition-colors"
                          >
                            Open
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div onClick={(e) => e.stopPropagation()}>
                    <TrashIcon
                      className="absolute top-3 right-3 scale-0 group-hover:scale-100 bg-(--bg-white) p-1.5 size-7 rounded text-(--text-red-500) text-xl cursor-pointer transition-all"
                      onClick={() => handleDeleteProject(project.id)}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center h-[80vh]">
          <h1 className="text-3xl font-semibold text-(--text-gray-300) ">
            You have no Projects Yet !
          </h1>
          <button
            onClick={() => navigate('/')}
            className="text-(--text-white) px-5 py-2 mt-5 rounded-md bg-(--bg-indigo-500) hover:bg-(--bg-indigo-600) active:scale-95 transition-all"
          >
            Create New
          </button>
        </div>
      )}
    </div>
  );
};

export default MyProjects;
