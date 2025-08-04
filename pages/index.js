import React from 'react';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/router';

const Index = () => {
  const router=useRouter();
  return (
        <div className="flex space-x-2 items-center justify-center h-screen">
          <Button onClick={() => router.push('/node-template-generator')}>
            Node JS Template Generator
          </Button>
          <Button onClick={() => router.push('/form-builder')}>
            Form Generator
          </Button>
          <Button onClick={() => router.push('/mvc-generator')}>
            MVC Generator
          </Button>
        </div>
  );
};

export default Index;
