import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Loader2Icon } from 'lucide-react';
import ProjectPreview from '../components/ProjectPreview.tsx';
import type { Project } from '../types';
import { getProjectById } from '../services/project.service.ts';
import { toast } from 'sonner';

function View() {
  const { projectId } = useParams();
  const [code, setCode] = useState('');
  const [loadind, setLoading] = useState(true);

  const fetchCode = async () => {
    try {
      const data = await getProjectById(projectId!);
      console.log('API response:', data);
      setCode(data.code);
    } catch (error: any) {
      console.log(error);
      toast.error(error?.response?.data?.message || error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCode();
  }, []);

  if (loadind) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2Icon className="size-7 animate-spin text-indigo-200" />
      </div>
    );
  }

  return (
    <div className="h-screen">
      {code && (
        <ProjectPreview
          project={{ current_code: code } as Project}
          isGenerating={false}
          device="desktop"
          showEditorPanel={false}
        />
      )}
    </div>
  );
}

export default View;
