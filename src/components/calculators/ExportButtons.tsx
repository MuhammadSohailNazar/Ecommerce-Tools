'use client';
import { useState } from 'react';
import { Download, FileText, Share2, Check } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { exportCSV } from '@/lib/export/csv';
import { exportPDF } from '@/lib/export/pdf';
import { track } from '@/lib/analytics';
import type { ExportData } from '@/types/calculator';

interface ExportButtonsProps {
  data: ExportData;
  toolName: string;
}

export function ExportButtons({ data, toolName }: ExportButtonsProps) {
  const [copied, setCopied] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);

  const handleCSV = () => {
    exportCSV(data);
    track('export_csv', { tool: toolName });
  };

  const handlePDF = async () => {
    setPdfLoading(true);
    try {
      await exportPDF(data);
      track('export_pdf', { tool: toolName });
    } finally {
      setPdfLoading(false);
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: data.title, url });
      } else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
      track('share_link', { tool: toolName });
    } catch {
      // user cancelled share
    }
  };

  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="secondary" size="sm" onClick={handleCSV}>
        <Download className="w-3.5 h-3.5" />
        Export CSV
      </Button>
      <Button variant="secondary" size="sm" onClick={handlePDF} loading={pdfLoading}>
        <FileText className="w-3.5 h-3.5" />
        Export PDF
      </Button>
      <Button variant="secondary" size="sm" onClick={handleShare}>
        {copied ? <Check className="w-3.5 h-3.5 text-success-400" /> : <Share2 className="w-3.5 h-3.5" />}
        {copied ? 'Copied!' : 'Share'}
      </Button>
    </div>
  );
}
