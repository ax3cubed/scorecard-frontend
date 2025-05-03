"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "@/components/ui/use-toast"
import { Loader2, RefreshCw } from "lucide-react"
import { usePromptConfig, useResetPromptConfig, useSavePromptConfig } from "@/hooks/use-prompt-config"

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState("general")
  const [template, setTemplate] = useState("")
  const [enabled, setEnabled] = useState(true)
  const [isEdited, setIsEdited] = useState(false)

  // Fetch the prompt configuration for the active tab
  const { data: promptConfig, isLoading, error } = usePromptConfig(activeTab)

  // Mutations for saving and resetting
  const saveConfig = useSavePromptConfig()
  const resetConfig = useResetPromptConfig()

  // Update the form when the tab changes or data is loaded
  useEffect(() => {
    if (promptConfig) {
      setTemplate(promptConfig.template)
      setEnabled(promptConfig.enabled)
      setIsEdited(false)
    }
  }, [promptConfig, activeTab])

  // Handle template change
  const handleTemplateChange = (value: string) => {
    setTemplate(value)
    setIsEdited(true)
  }

  // Handle enabled change
  const handleEnabledChange = (checked: boolean) => {
    setEnabled(checked)
    setIsEdited(true)
  }

  // Save the configuration
  const handleSave = async () => {
    try {
      await saveConfig.mutateAsync({
        section: activeTab,
        template,
        enabled,
      })

      toast({
        title: "Success",
        description: "Prompt configuration saved successfully",
      })

      setIsEdited(false)
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save prompt configuration",
        variant: "destructive",
      })
    }
  }

  // Reset the configuration to default
  const handleReset = async () => {
    try {
      await resetConfig.mutateAsync(activeTab)

      toast({
        title: "Success",
        description: "Prompt configuration reset to default",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to reset prompt configuration",
        variant: "destructive",
      })
    }
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="text-3xl font-bold mb-6">Prompt Configuration</h1>

      <Card>
        <CardHeader>
          <CardTitle>AI Prompt Settings</CardTitle>
          <CardDescription>
            Configure the prompts used to generate AI content for different sections of the results page.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-4">
              <TabsTrigger value="general">General Insights</TabsTrigger>
              <TabsTrigger value="strengths">Strengths</TabsTrigger>
              <TabsTrigger value="improvements">Improvements</TabsTrigger>
              <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
            </TabsList>

            <TabsContent value={activeTab} className="space-y-4">
              {isLoading ? (
                <div className="flex items-center justify-center p-8">
                  <Loader2 className="h-8 w-8 text-blue-500 animate-spin" />
                </div>
              ) : error ? (
                <div className="p-4 bg-red-50 text-red-500 rounded-md">
                  Error loading prompt configuration. Please try again.
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-medium">Enable AI Generation</h3>
                    <Switch checked={enabled} onCheckedChange={handleEnabledChange} />
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-lg font-medium">Prompt Template</h3>
                    <Textarea
                      value={template}
                      onChange={(e) => handleTemplateChange(e.target.value)}
                      rows={10}
                      placeholder="Enter your custom prompt template..."
                      className="font-mono text-sm"
                    />
                    <p className="text-sm text-gray-500">
                      Use this template to guide the AI in generating content for this section. The system will
                      automatically include the scorecard data in the prompt.
                    </p>
                  </div>
                </>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>

        <CardFooter className="flex justify-between">
          <Button
            variant="outline"
            onClick={handleReset}
            disabled={isLoading || resetConfig.isPending}
            className="flex items-center gap-2"
          >
            {resetConfig.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            Reset to Default
          </Button>

          <Button onClick={handleSave} disabled={isLoading || !isEdited || saveConfig.isPending}>
            {saveConfig.isPending ? "Saving..." : "Save Configuration"}
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
