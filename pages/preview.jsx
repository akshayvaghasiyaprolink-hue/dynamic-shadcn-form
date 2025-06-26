"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { useState } from "react"

const FormSchema = z.object({
  hello: z.enum(["gfd"], { required_error: "Please select a hello" }),
  email: z.string().optional()
})

export default function GeneratedForm() {
  const [loading, setLoading] = useState(false)
  const form = useForm({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      hello: "",
      email: ""
    },
  })


  async function onSubmit(data) {
    setLoading(true)
    
    try {
      const response = await fetch('/api/submit-form', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })
      
      if (response.ok) {
        const result = await response.json()
        toast("Form submitted successfully!", {
          description: "Your form has been submitted successfully."
        })
        form.reset()
      } else {
        throw new Error('Failed to submit form')
      }
    } catch (error) {
      toast("Error", {
        description: "There was an error submitting your form. Please try again."
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-6">Generated Form</h2>
      
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <FormField
            control={form.control}
            name="hello"
            render={({ field }) => (
              <FormItem className="space-y-3">
                <FormLabel>hello *</FormLabel>
                <FormControl>
                  <RadioGroup
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    className="flex flex-col space-y-1"
                  >
                    <FormItem className="flex items-center space-x-3 space-y-0">
                      <FormControl>
                        <RadioGroupItem value="gfd" />
                      </FormControl>
                      <Label className="font-normal">
                        gfd
                      </Label>
                    </FormItem>
                  </RadioGroup>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>email</FormLabel>
                <FormControl>
                  <Input
                    type="select"
                    placeholder="Enter email"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Submitting..." : "Submit Form"}
          </Button>
        </form>
      </Form>
    </div>
  )
}