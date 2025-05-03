import { User, Mail, MapPin } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import type { UserInfoProps } from "@/types/scoreapp"

export function UserInfo({ name, email, country }: UserInfoProps) {
  return (
    <Card className="bg-white shadow-sm border-0">
      <CardContent className="p-4">
        <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="bg-slate-100 p-2 rounded-full">
              <User className="h-5 w-5 text-slate-600" />
            </div>
            <span className="text-slate-700">{name}</span>
          </div>

          <div className="flex items-center gap-2">
            <div className="bg-slate-100 p-2 rounded-full">
              <Mail className="h-5 w-5 text-slate-600" />
            </div>
            <span className="text-slate-700">{email}</span>
          </div>

          <div className="flex items-center gap-2">
            <div className="bg-slate-100 p-2 rounded-full">
              <MapPin className="h-5 w-5 text-slate-600" />
            </div>
            <span className="text-slate-700">{country}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
