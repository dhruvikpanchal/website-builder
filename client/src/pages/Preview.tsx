import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Loader2Icon } from 'lucide-react';
import ProjectPreview from '../components/ProjectPreview.tsx';
import { getProjectPreview } from '../services/project.service.ts';
import type { Project, Version } from '../types';
import { toast } from 'sonner';
import { authClient } from '@/lib/auth-client.ts';

function Preview() {
  const { data: session, isPending } = authClient.useSession();
  const { projectId, versionId } = useParams();
  const [code, setCode] = useState('');
  const [loadind, setLoading] = useState(true);

  const fetchCode = async () => {
    try {
      const data = await getProjectPreview(projectId!);
      console.log(data);

      let code = data?.project?.current_code;

      if (versionId) {
        const version = data?.project?.versions?.find((v: Version) => v.id === versionId);

        if (version) {
          console.log(version);
          code = version.code;
        }
      }

      setCode(code);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || error.message);
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isPending && session?.user) {
      fetchCode();
    }
  }, [session?.user]);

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

export default Preview;
