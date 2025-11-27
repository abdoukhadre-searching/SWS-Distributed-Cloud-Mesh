import { GoogleGenAI } from "@google/genai";
import { Node, HypervisorType, NetworkStrategy } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeNetworkHealth = async (nodes: Node[]): Promise<string> => {
  try {
    const nodeSummary = nodes.map(n => 
      `- ${n.name} (${n.status}): CPU ${n.stats.cpuUsage}%, Network ${n.network.latency}ms, Tunnel: ${n.network.isTunnelActive}`
    ).join('\n');

    const prompt = `
      Act as a Senior DevOps Engineer for SWS (Senegal Web Services), a distributed cloud platform running on personal computers.
      
      Analyze the following node status report:
      ${nodeSummary}
      
      Provide a concise status report (max 3 sentences) focusing on:
      1. Overall grid health.
      2. Any specific nodes showing signs of instability or high load.
      3. A recommendation for load balancing or network optimization.
      
      Keep the tone technical and professional.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt
    });

    return response.text || "Unable to generate analysis.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "AI Analysis temporarily unavailable. Check API Key configuration.";
  }
};

interface InstallerConfig {
  yaml: string;
  script: string;
}

export const generateInstallerConfig = async (
  specs: string, 
  hypervisor: HypervisorType, 
  netStrategy: NetworkStrategy
): Promise<InstallerConfig> => {
   try {
    const prompt = `
      You are the SWS Infrastructure Architect. A user is provisioning a new node with:
      - HW: ${specs}
      - Engine: ${hypervisor.toUpperCase()}
      - Net Mode: ${netStrategy.toUpperCase()}
      
      Generate a JSON response with two fields:
      1. "yaml": A technical "Deployment Manifest" (YAML) listing kernel modules, packages, and network config.
      2. "script": A raw BASH installation script to execute this on a Debian/Ubuntu machine.
      
      The BASH script must:
      - Update apt and install dependencies (e.g., firecracker-pilot, mptcpd, wireguard).
      - Modprobe the required kernel modules.
      - Configure the network interface.
      - Echo a "Join Success" message at the end.
      
      Output ONLY raw JSON. No markdown blocks.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    const text = response.text || "{}";
    try {
      return JSON.parse(text);
    } catch (e) {
      // Fallback if JSON parsing fails
      return {
        yaml: text,
        script: "# Error parsing AI response. View YAML for details."
      };
    }

  } catch (error) {
    return {
      yaml: `config:\n  target: ${hypervisor}\n  network: ${netStrategy}\n  error: "AI Offline"`,
      script: `#!/bin/bash\n# Fallback Installer\necho "Installing ${hypervisor}..."`
    };
  }
}