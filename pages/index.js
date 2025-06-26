import React, { useState } from 'react';
import FormBuilder from '@/components/form-builder';
import MVCGenerator from '@/components/mvc-generator';
import { Button } from '@/components/ui/button';

const Index = () => {
  const [tab, setTab] = useState(null);

  return (
    <>
      {["MVC Generator", "Dynamic Shadcn Form Generator"].includes(tab) ? (
        tab === "Dynamic Shadcn Form Generator" ? (
          <FormBuilder />
        ) : (
          <MVCGenerator />
        )
      ) : (
        <div className="flex space-x-2 items-center justify-center h-screen">
          <Button onClick={() => setTab("Dynamic Shadcn Form Generator")}>
            Form Generator
          </Button>
          <Button onClick={() => setTab("MVC Generator")}>
            MVC Generator
          </Button>
        </div>
      )}
    </>
  );
};

export default Index;
