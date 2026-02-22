
import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { TimeEntry } from '../types';

interface HeatmapProps {
  entries: TimeEntry[];
}

const Heatmap: React.FC<HeatmapProps> = ({ entries }) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || !d3) return;

    // Data processing: group by date
    const dateCounts: Record<string, number> = {};
    entries.forEach(e => {
      try {
        const date = new Date(e.timestamp).toISOString().split('T')[0];
        dateCounts[date] = (dateCounts[date] || 0) + 1;
      } catch (err) {
        console.error("Invalid entry timestamp:", e);
      }
    });

    const data = Object.entries(dateCounts).map(([date, count]) => ({
      date: new Date(date),
      count
    }));

    // Setup SVG
    const width = 800;
    const height = 140;
    const cellSize = 13;
    const margin = { top: 30, right: 20, bottom: 10, left: 40 };

    const svg = d3.select(svgRef.current)
      .attr('viewBox', `0 0 ${width} ${height}`)
      .html('');

    const colorScale = d3.scaleSequential(d3.interpolateBlues)
      .domain([0, d3.max(data, d => d.count) || 5]);

    // Use current year or the year from most recent data
    const year = entries.length > 0 ? new Date(entries[0].timestamp).getFullYear() : new Date().getFullYear();
    const timeRange = d3.timeDays(
      new Date(year, 0, 1),
      new Date(year + 1, 0, 1)
    );

    const yearGroup = svg.append('g')
      .attr('transform', `translate(${margin.left}, ${margin.top})`);

    yearGroup.selectAll('rect')
      .data(timeRange)
      .enter()
      .append('rect')
      .attr('width', cellSize - 3)
      .attr('height', cellSize - 3)
      .attr('x', d => {
        const weekCount = d3.timeWeek.count(new Date(year, 0, 1), d);
        return weekCount * cellSize;
      })
      .attr('y', d => d.getDay() * cellSize)
      .attr('fill', d => {
        const dateStr = d.toISOString().split('T')[0];
        const count = dateCounts[dateStr] || 0;
        return count === 0 ? '#0f172a' : colorScale(count);
      })
      .attr('rx', 1)
      .append('title')
      .text(d => `${d.toDateString()}: ${dateCounts[d.toISOString().split('T')[0]] || 0} mana fragments`);

    const days = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    yearGroup.selectAll('text.day')
      .data([1, 3, 5])
      .enter()
      .append('text')
      .attr('class', 'day')
      .attr('x', -10)
      .attr('y', d => (d + 0.5) * cellSize)
      .attr('dy', '0.31em')
      .attr('text-anchor', 'end')
      .style('font-size', '8px')
      .style('font-weight', 'bold')
      .style('fill', '#334155')
      .text(d => days[d]);

    const monthLabels = d3.timeMonths(new Date(year, 0, 1), new Date(year + 1, 0, 1));
    yearGroup.selectAll('text.month')
      .data(monthLabels)
      .enter()
      .append('text')
      .attr('class', 'month')
      .attr('x', d => d3.timeWeek.count(new Date(year, 0, 1), d) * cellSize)
      .attr('y', -10)
      .style('font-size', '8px')
      .style('font-weight', '900')
      .style('fill', '#0ea5e9')
      .style('text-transform', 'uppercase')
      .text(d => d3.timeFormat('%b')(d));

  }, [entries]);

  return (
    <div className="w-full bg-slate-900/20 rounded-xl overflow-hidden">
      <h3 className="text-[10px] font-black text-sky-400 mb-6 uppercase tracking-[0.3em] system-font border-b border-sky-500/10 pb-2">Manifestation Frequency Calendar</h3>
      <div className="overflow-x-auto pb-4">
         <svg ref={svgRef} className="w-full min-w-[700px] h-auto"></svg>
      </div>
    </div>
  );
};

export default Heatmap;
