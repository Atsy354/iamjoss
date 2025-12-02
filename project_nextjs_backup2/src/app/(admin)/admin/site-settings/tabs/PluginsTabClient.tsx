"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { toggleSitePluginAction } from "../actions";

export interface Plugin {
  id: string;
  name: string;
  description: string;
  category: string;
  enabled: boolean;
  version?: string;
  author?: string;
  configurable?: boolean;
}

interface PluginsTabClientProps {
  items: Plugin[];
  onTogglePlugin?: (pluginId: string, enabled: boolean) => Promise<{ success: boolean; message?: string }>;
}

export default function PluginsTabClient({ items, onTogglePlugin }: PluginsTabClientProps) {
  const [plugins, setPlugins] = useState<Plugin[]>(items);
  const [isPending, startTransition] = useTransition();
  const [expandedPlugins, setExpandedPlugins] = useState<Set<string>>(new Set());

  const grouped = plugins.reduce<Record<string, Plugin[]>>((acc, plugin) => {
    const key = plugin.category ?? "other";
    if (!acc[key]) acc[key] = [];
    acc[key].push(plugin);
    return acc;
  }, {});

  const handleTogglePlugin = async (pluginId: string, enabled: boolean) => {
    startTransition(async () => {
      try {
        let result;
        if (onTogglePlugin) {
          result = await onTogglePlugin(pluginId, enabled);
        } else {
          const formData = new FormData();
          formData.append("plugin_id", pluginId);
          formData.append("enabled", String(enabled));
          result = await toggleSitePluginAction(formData);
        }

        if (result.success) {
          setPlugins((prev) =>
            prev.map((p) => (p.id === pluginId ? { ...p, enabled } : p))
          );
          toast.success(`Plugin ${enabled ? "enabled" : "disabled"}`);
        } else {
          toast.error(result.message || "Failed to toggle plugin");
        }
      } catch (error) {
        toast.error("Error toggling plugin");
      }
    });
  };

  const toggleExpanded = (pluginId: string) => {
    setExpandedPlugins((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(pluginId)) {
        newSet.delete(pluginId);
      } else {
        newSet.add(pluginId);
      }
      return newSet;
    });
  };

  const handlePluginAction = (plugin: Plugin, action: string) => {
    switch (action) {
      case 'settings':
        toast.info(`Opening settings for ${plugin.name}`);
        break;
      case 'delete':
        if (confirm(`Are you sure you want to delete ${plugin.name}?`)) {
          toast.info(`Deleting ${plugin.name}...`);
        }
        break;
      case 'upgrade':
        toast.info(`Checking for updates for ${plugin.name}...`);
        break;
    }
  };

  return (
    <div>
      {/* Header Section */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '1.5rem'
      }}>
        <h2 style={{
          fontSize: '1.125rem',
          fontWeight: 700,
          color: '#000',
          margin: 0
        }}>
          Plugins
        </h2>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button style={{
            fontSize: '0.875rem',
            fontWeight: 400,
            padding: '0.5rem 1rem',
            backgroundColor: '#fff',
            color: '#007ab2',
            border: '1px solid #007ab2',
            borderRadius: '3px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            🔍 Search
          </button>
          <button style={{
            fontSize: '0.875rem',
            fontWeight: 400,
            padding: '0.5rem 1rem',
            backgroundColor: '#007ab2',
            color: '#fff',
            border: 'none',
            borderRadius: '3px',
            cursor: 'pointer'
          }}>
            Upload A New Plugin
          </button>
        </div>
      </div>

      {/* Table Header */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '40px 1fr 2fr 100px',
        padding: '0.75rem 1rem',
        backgroundColor: '#f5f5f5',
        borderTop: '1px solid #ddd',
        borderBottom: '1px solid #ddd',
        fontSize: '0.875rem',
        fontWeight: 600,
        color: '#333',
        marginBottom: '1rem'
      }}>
        <div></div>
        <div>Name</div>
        <div>Description</div>
        <div style={{ textAlign: 'center' }}>Enabled</div>
      </div>

      {/* Plugin Categories */}
      {Object.entries(grouped).map(([category, categoryPlugins]) => (
        <div key={category} style={{ marginBottom: '1.5rem' }}>
          {/* Category Header */}
          <div style={{
            backgroundColor: '#e8e8e8',
            padding: '0.5rem 1rem',
            fontSize: '0.875rem',
            fontWeight: 600,
            color: '#000',
            borderTop: '1px solid #ddd',
            borderBottom: '1px solid #ddd',
            marginBottom: '0'
          }}>
            {getPluginCategoryLabel(category)} ({categoryPlugins.length})
          </div>

          {/* Plugins List */}
          {categoryPlugins.map((plugin) => (
            <div key={plugin.id}>
              {/* Plugin Row */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: '40px 1fr 2fr 100px',
                padding: '0.75rem 1rem',
                borderBottom: '1px solid #f0f0f0',
                alignItems: 'start',
                backgroundColor: '#fff'
              }}>
                {/* Expand Arrow */}
                <button
                  onClick={() => toggleExpanded(plugin.id)}
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    padding: 0,
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'flex-start',
                    marginTop: '2px'
                  }}
                >
                  <span style={{
                    fontSize: '0.625rem',
                    color: '#007ab2',
                    display: 'inline-block',
                    transform: expandedPlugins.has(plugin.id) ? 'rotate(90deg)' : 'rotate(0deg)',
                    transition: 'transform 0.2s'
                  }}>
                    ▶
                  </span>
                </button>

                {/* Plugin Name */}
                <div style={{
                  fontSize: '0.875rem',
                  color: '#000',
                  fontWeight: 400,
                  lineHeight: 1.4
                }}>
                  {plugin.name}
                </div>

                {/* Plugin Description */}
                <div style={{
                  fontSize: '0.875rem',
                  color: '#333',
                  lineHeight: 1.4
                }}>
                  {plugin.description}
                </div>

                {/* Enabled Checkbox */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'flex-start',
                  paddingTop: '2px'
                }}>
                  <input
                    type="checkbox"
                    checked={plugin.enabled}
                    onChange={(e) => handleTogglePlugin(plugin.id, e.target.checked)}
                    disabled={isPending}
                    style={{
                      width: '16px',
                      height: '16px',
                      cursor: 'pointer',
                      margin: 0
                    }}
                  />
                </div>
              </div>

              {/* Expanded Menu */}
              {expandedPlugins.has(plugin.id) && (
                <div style={{
                  backgroundColor: '#fafafa',
                  borderBottom: '1px solid #f0f0f0',
                  padding: '0.75rem 1rem 0.75rem 3rem'
                }}>
                  <div style={{
                    display: 'flex',
                    gap: '1.5rem',
                    fontSize: '0.875rem'
                  }}>
                    <button
                      onClick={() => handlePluginAction(plugin, 'settings')}
                      style={{
                        color: '#007ab2',
                        textDecoration: 'underline',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        padding: 0,
                        fontSize: '0.875rem'
                      }}
                    >
                      Settings
                    </button>
                    <button
                      onClick={() => handlePluginAction(plugin, 'delete')}
                      style={{
                        color: '#007ab2',
                        textDecoration: 'underline',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        padding: 0,
                        fontSize: '0.875rem'
                      }}
                    >
                      Delete
                    </button>
                    <button
                      onClick={() => handlePluginAction(plugin, 'upgrade')}
                      style={{
                        color: '#007ab2',
                        textDecoration: 'underline',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        padding: 0,
                        fontSize: '0.875rem'
                      }}
                    >
                      Upgrade
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      ))}

      {plugins.length === 0 && (
        <div style={{
          textAlign: 'center',
          padding: '3rem',
          color: '#999',
          fontStyle: 'italic',
          fontSize: '0.875rem'
        }}>
          No plugins found
        </div>
      )}
    </div>
  );
}

function getPluginCategoryLabel(category: string) {
  const labels: Record<string, string> = {
    generic: "Generic Plugins",
    importexport: "Import/Export Plugins",
    metadata: "Metadata Plugins",
    "oai-metadata": "OAI Metadata Format Plugins",
    reports: "Report Plugins",
    blocks: "Block Plugins",
    gateway: "Gateway Plugins",
    authorization: "Authorization Plugins",
    payment: "Payment Plugins",
    pubid: "Public Identifier Plugins",
    theme: "Theme Plugins",
  };
  return labels[category] ?? category.replace(/(^|\s)\w/g, (c) => c.toUpperCase());
}