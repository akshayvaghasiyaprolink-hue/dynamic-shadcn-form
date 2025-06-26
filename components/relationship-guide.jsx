import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Link, Users, ShoppingCart, Tag } from "lucide-react"

export function RelationshipGuide() {
  const examples = [
    {
      icon: <Users className="w-4 h-4" />,
      title: "One-to-One",
      description: "User has one Profile",
      example: "user → profile (ObjectId ref)",
      badge: "1:1",
    },
    {
      icon: <ShoppingCart className="w-4 h-4" />,
      title: "One-to-Many",
      description: "User has many Orders",
      example: "user → orders (Array of ObjectId refs)",
      badge: "1:N",
    },
    {
      icon: <Tag className="w-4 h-4" />,
      title: "Many-to-Many",
      description: "Post has many Tags",
      example: "post → tags (Array of ObjectId refs)",
      badge: "N:N",
    },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Link className="w-5 h-5" />
          Relationship Guide
        </CardTitle>
        <CardDescription>Common MongoDB relationship patterns</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {examples.map((example, index) => (
          <div key={index} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-2">
              {example.icon}
              <Badge variant="secondary">{example.badge}</Badge>
            </div>
            <div className="flex-1">
              <h4 className="font-medium text-sm">{example.title}</h4>
              <p className="text-xs text-gray-600 mb-1">{example.description}</p>
              <code className="text-xs bg-white px-2 py-1 rounded">{example.example}</code>
            </div>
          </div>
        ))}

        <div className="mt-4 p-3 bg-blue-50 rounded-lg">
          <h4 className="font-medium text-sm text-blue-900 mb-2">Tips:</h4>
          <ul className="text-xs text-blue-800 space-y-1">
            <li>• Use "ObjectId" type for ObjectId relationships</li>
            <li>• Use "Array" checkbox for one-to-many relationships</li>
            <li>• Reference Model should match the target model name</li>
            <li>• Controllers automatically populate referenced data</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  )
}
