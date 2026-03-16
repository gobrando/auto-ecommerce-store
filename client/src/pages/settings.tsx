import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Settings,
  Palette,
  Bell,
  Shield,
  Zap,
  Globe,
  Moon,
  Sun,
  Save,
} from "lucide-react";
import { useTheme } from "@/lib/theme";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

export default function SettingsPage() {
  const { theme, toggleTheme } = useTheme();
  const { toast } = useToast();
  const [autoOptimize, setAutoOptimize] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [experimentAlerts, setExperimentAlerts] = useState(true);
  const [revenueThreshold, setRevenueThreshold] = useState("100");
  const [defaultTheme, setDefaultTheme] = useState("minimalist");
  const [significanceLevel, setSignificanceLevel] = useState("95");

  const handleSave = () => {
    toast({
      title: "Settings Saved",
      description: "Your preferences have been updated.",
    });
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold" data-testid="settings-title">Settings</h1>
        <p className="text-muted-foreground">
          Configure your store generator preferences
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="h-5 w-5" />
            Appearance
          </CardTitle>
          <CardDescription>
            Customize how the dashboard looks
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Dark Mode</Label>
              <p className="text-sm text-muted-foreground">
                Toggle between light and dark themes
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Sun className="h-4 w-4 text-muted-foreground" />
              <Switch
                checked={theme === "dark"}
                onCheckedChange={toggleTheme}
                data-testid="switch-dark-mode"
              />
              <Moon className="h-4 w-4 text-muted-foreground" />
            </div>
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Default Store Theme</Label>
              <p className="text-sm text-muted-foreground">
                Default theme for new stores
              </p>
            </div>
            <Select value={defaultTheme} onValueChange={setDefaultTheme}>
              <SelectTrigger className="w-[180px]" data-testid="select-default-theme">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="minimalist">Minimalist</SelectItem>
                <SelectItem value="luxury">Luxury</SelectItem>
                <SelectItem value="playful">Playful</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            Optimization
          </CardTitle>
          <CardDescription>
            Configure A/B testing and optimization settings
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Auto-Optimize Winners</Label>
              <p className="text-sm text-muted-foreground">
                Automatically shift traffic to winning variants
              </p>
            </div>
            <Switch
              checked={autoOptimize}
              onCheckedChange={setAutoOptimize}
              data-testid="switch-auto-optimize"
            />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Statistical Significance Level</Label>
              <p className="text-sm text-muted-foreground">
                Minimum confidence to declare a winner
              </p>
            </div>
            <Select value={significanceLevel} onValueChange={setSignificanceLevel}>
              <SelectTrigger className="w-[120px]" data-testid="select-significance">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="90">90%</SelectItem>
                <SelectItem value="95">95%</SelectItem>
                <SelectItem value="99">99%</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Minimum Sample Size</Label>
              <p className="text-sm text-muted-foreground">
                Minimum visitors before analysis
              </p>
            </div>
            <Input
              type="number"
              className="w-[120px]"
              defaultValue="100"
              data-testid="input-min-sample"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Notifications
          </CardTitle>
          <CardDescription>
            Configure alerts and notifications
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Email Notifications</Label>
              <p className="text-sm text-muted-foreground">
                Receive updates via email
              </p>
            </div>
            <Switch
              checked={emailNotifications}
              onCheckedChange={setEmailNotifications}
              data-testid="switch-email-notifications"
            />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Experiment Alerts</Label>
              <p className="text-sm text-muted-foreground">
                Get notified when experiments reach significance
              </p>
            </div>
            <Switch
              checked={experimentAlerts}
              onCheckedChange={setExperimentAlerts}
              data-testid="switch-experiment-alerts"
            />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Revenue Threshold Alert</Label>
              <p className="text-sm text-muted-foreground">
                Alert when daily revenue exceeds threshold
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground">$</span>
              <Input
                type="number"
                className="w-[100px]"
                value={revenueThreshold}
                onChange={(e) => setRevenueThreshold(e.target.value)}
                data-testid="input-revenue-threshold"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5" />
            Store Defaults
          </CardTitle>
          <CardDescription>
            Default settings for new stores
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Default Currency</Label>
              <Select defaultValue="usd">
                <SelectTrigger data-testid="select-currency">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="usd">USD ($)</SelectItem>
                  <SelectItem value="eur">EUR (€)</SelectItem>
                  <SelectItem value="gbp">GBP (£)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Default Language</Label>
              <Select defaultValue="en">
                <SelectTrigger data-testid="select-language">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="es">Spanish</SelectItem>
                  <SelectItem value="fr">French</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Default Primary Color</Label>
            <div className="flex gap-2">
              <Input
                type="color"
                defaultValue="#3B82F6"
                className="w-12 h-9 p-1"
                data-testid="input-default-primary-color"
              />
              <Input
                defaultValue="#3B82F6"
                className="flex-1"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            API & Integration
          </CardTitle>
          <CardDescription>
            API keys and external integrations
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label>API Key</Label>
            <div className="flex gap-2">
              <Input
                type="password"
                value="sk_live_xxxxxxxxxxxxxxxxxxxxxx"
                readOnly
                className="flex-1 font-mono text-sm"
                data-testid="input-api-key"
              />
              <Button variant="outline" data-testid="button-regenerate-key">Regenerate</Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Use this key to access the StoreForge API
            </p>
          </div>
          <Separator />
          <div className="space-y-2">
            <Label>Webhook URL</Label>
            <Input
              placeholder="https://your-server.com/webhook"
              data-testid="input-webhook-url"
            />
            <p className="text-xs text-muted-foreground">
              Receive real-time events for orders and experiments
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSave} data-testid="button-save-settings">
          <Save className="h-4 w-4 mr-2" />
          Save Settings
        </Button>
      </div>
    </div>
  );
}
