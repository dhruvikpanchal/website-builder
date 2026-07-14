import { useEffect, useState } from 'react';
import type { Project } from '../types/index.ts';
import { Loader2Icon } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { sanitizePreviewHtml } from '../utils/sanitizePreview.ts';
import { getPublishedProject } from '../services/project.service.ts';
import { toast } from 'sonner';

function Community() {
  const [loading, setLoading] = useState(true);
  const [projects, setProjects] = useState<Project[]>([]);
  const navigate = useNavigate();

  const fetchProjects = async () => {
    try {
      const data = await getPublishedProject();

      console.log('API response:', data);

      setProjects(data.projects);
    } catch (error: any) {
      console.log(error);
      toast.error(error?.response?.data?.message || error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  return (
    <div className="px-4 md:px-16 lg:px-24 xl:px-32">
      {loading ? (
        <div className="flex items-center justify-center h-[80vh]">
          <Loader2Icon className="size-7 animate-spin text-(--text-indigo-200) " />
        </div>
      ) : projects.length > 0 ? (
        <div className="py-10 min-h-[80vh]">
          <div className="flex items-center justify-between mb-12">
            <h1 className="text-2xl font-medium text-(--text-white)">
              Published Projects
            </h1>
          </div>

          <div className="flex flex-wrap gap-3.5">
            {projects.map((project) => (
              <Link
                key={project.id}
                to={`/view/${project.id}`}
                target="_blank"
                className="w-72 max-sm:mx-auto cursor-pointer bg-(--bg-gray-900-60) border border-(--bd-gray-700) rounded-lg overflow-hidden group hover:border-(--bd-indigo-800-80) transition-all duration-300"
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
                          <button className="px-3 py-1.5 bg-white/10 hover:bg-white/15 rounded-md transition-all flex flex-row gap-1.5">
                            <span className="bg-gray-200 size-4.5 rounded-full text-black font-semibold flex items-center justify-center">
                              {project.user?.name?.slice(0, 1)}
                            </span>
                            {project.user?.name}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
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
}

export default Community;
