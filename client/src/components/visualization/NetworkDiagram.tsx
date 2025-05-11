import { useRef, useEffect } from 'react';

interface NetworkDiagramProps {
  data: {
    nodes: {
      id: string;
      label: string;
      color?: string;
      title?: string;
      data?: Record<string, any>;
    }[];
    edges: {
      id: string;
      from: string;
      to: string;
      label?: string;
      arrows?: string;
    }[];
  };
}

export default function NetworkDiagram({ data }: NetworkDiagramProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    renderBasicNetworkDiagram();
  }, [data]);
  
  const renderBasicNetworkDiagram = () => {
    if (!containerRef.current) return;
    
    // Clear the container
    containerRef.current.innerHTML = '';
    
    // Create the main container
    const svgContainer = document.createElement('div');
    svgContainer.style.width = '100%';
    svgContainer.style.height = '100%';
    svgContainer.style.overflow = 'auto';
    svgContainer.style.position = 'relative';
    
    // If there are no nodes, show a message
    if (data.nodes.length === 0) {
      const emptyMessage = document.createElement('div');
      emptyMessage.textContent = 'No tasks found for network diagram';
      emptyMessage.style.position = 'absolute';
      emptyMessage.style.top = '50%';
      emptyMessage.style.left = '50%';
      emptyMessage.style.transform = 'translate(-50%, -50%)';
      emptyMessage.style.color = '#718096';
      svgContainer.appendChild(emptyMessage);
      containerRef.current.appendChild(svgContainer);
      return;
    }
    
    // Create SVG element
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '100%');
    svg.setAttribute('height', '100%');
    svg.style.minWidth = '800px';
    svg.style.minHeight = '600px';
    
    // Calculate positions for nodes in a hierarchical layout
    const nodePositions = calculateNodePositions(data.nodes, data.edges);
    
    // Draw edges first so they are behind the nodes
    data.edges.forEach(edge => {
      const sourcePos = nodePositions[edge.from];
      const targetPos = nodePositions[edge.to];
      
      if (sourcePos && targetPos) {
        // Create path for the edge
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        
        // Calculate path
        const startX = sourcePos.x + 75; // Middle right of source node
        const startY = sourcePos.y + 30; // Middle of source node
        const endX = targetPos.x; // Middle left of target node
        const endY = targetPos.y + 30; // Middle of target node
        
        // Define Bezier curve control points
        const controlX1 = startX + 50;
        const controlY1 = startY;
        const controlX2 = endX - 50;
        const controlY2 = endY;
        
        const dAttr = `M ${startX} ${startY} C ${controlX1} ${controlY1}, ${controlX2} ${controlY2}, ${endX} ${endY}`;
        path.setAttribute('d', dAttr);
        path.setAttribute('fill', 'none');
        path.setAttribute('stroke', '#ccc');
        path.setAttribute('stroke-width', '2');
        
        // Add arrow for direction
        if (edge.arrows === 'to' || !edge.arrows) {
          const marker = document.createElementNS('http://www.w3.org/2000/svg', 'marker');
          marker.setAttribute('id', `arrowhead-${edge.id}`);
          marker.setAttribute('markerWidth', '10');
          marker.setAttribute('markerHeight', '7');
          marker.setAttribute('refX', '10');
          marker.setAttribute('refY', '3.5');
          marker.setAttribute('orient', 'auto');
          
          const polygon = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
          polygon.setAttribute('points', '0 0, 10 3.5, 0 7');
          polygon.setAttribute('fill', '#ccc');
          
          marker.appendChild(polygon);
          svg.appendChild(marker);
          
          path.setAttribute('marker-end', `url(#arrowhead-${edge.id})`);
        }
        
        // Add edge label if available
        if (edge.label) {
          const textElement = document.createElementNS('http://www.w3.org/2000/svg', 'text');
          const midPointX = (startX + endX) / 2;
          const midPointY = (startY + endY) / 2 - 10;
          
          textElement.setAttribute('x', midPointX.toString());
          textElement.setAttribute('y', midPointY.toString());
          textElement.setAttribute('text-anchor', 'middle');
          textElement.setAttribute('fill', '#718096');
          textElement.setAttribute('font-size', '10px');
          textElement.textContent = edge.label;
          
          // Add background rectangle to make text more readable
          const textBg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
          textBg.setAttribute('fill', 'white');
          textBg.setAttribute('fill-opacity', '0.8');
          
          // We need to append the text to get its dimensions first
          svg.appendChild(textElement);
          const textBBox = textElement.getBBox();
          
          textBg.setAttribute('x', (textBBox.x - 2).toString());
          textBg.setAttribute('y', (textBBox.y - 2).toString());
          textBg.setAttribute('width', (textBBox.width + 4).toString());
          textBg.setAttribute('height', (textBBox.height + 4).toString());
          
          svg.insertBefore(textBg, textElement);
        }
        
        svg.appendChild(path);
      }
    });
    
    // Draw nodes
    data.nodes.forEach(node => {
      const pos = nodePositions[node.id];
      if (pos) {
        // Create a group for the node
        const nodeGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        nodeGroup.setAttribute('transform', `translate(${pos.x}, ${pos.y})`);
        
        // Create the node shape (rectangle with rounded corners)
        const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        rect.setAttribute('width', '150');
        rect.setAttribute('height', '60');
        rect.setAttribute('rx', '5');
        rect.setAttribute('ry', '5');
        rect.setAttribute('fill', node.color || '#3b82f6');
        rect.setAttribute('stroke', '#4B5563');
        rect.setAttribute('stroke-width', '1');
        
        // Create the node label
        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('x', '75');
        text.setAttribute('y', '25');
        text.setAttribute('text-anchor', 'middle');
        text.setAttribute('fill', 'white');
        text.setAttribute('font-size', '12px');
        text.setAttribute('font-weight', 'bold');
        text.textContent = node.label;
        
        // Add second line with additional info if available
        if (node.data) {
          const extraInfo = [];
          if (node.data.function) extraInfo.push(`Function: ${node.data.function}`);
          if (node.data.duration) extraInfo.push(`Duration: ${node.data.duration}d`);
          
          if (extraInfo.length > 0) {
            const subText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            subText.setAttribute('x', '75');
            subText.setAttribute('y', '45');
            subText.setAttribute('text-anchor', 'middle');
            subText.setAttribute('fill', 'white');
            subText.setAttribute('font-size', '10px');
            subText.textContent = extraInfo.join(' | ');
            nodeGroup.appendChild(subText);
          }
        }
        
        // Add all elements to the group
        nodeGroup.appendChild(rect);
        nodeGroup.appendChild(text);
        
        // Add title for hover
        if (node.title) {
          const title = document.createElementNS('http://www.w3.org/2000/svg', 'title');
          title.textContent = node.title;
          nodeGroup.appendChild(title);
        }
        
        svg.appendChild(nodeGroup);
      }
    });
    
    svgContainer.appendChild(svg);
    containerRef.current.appendChild(svgContainer);
  };
  
  // Function to calculate node positions in a hierarchical layout
  const calculateNodePositions = (nodes: any[], edges: any[]) => {
    const nodeMap: Record<string, { x: number; y: number, level: number }> = {};
    
    // Create a directed graph
    const graph: Record<string, string[]> = {};
    const incomingCount: Record<string, number> = {};
    
    // Initialize
    nodes.forEach(node => {
      graph[node.id] = [];
      incomingCount[node.id] = 0;
    });
    
    // Build the graph
    edges.forEach(edge => {
      const from = edge.from;
      const to = edge.to;
      
      graph[from].push(to);
      incomingCount[to] = (incomingCount[to] || 0) + 1;
    });
    
    // Find sources (nodes with no incoming edges)
    const sources = nodes
      .map(node => node.id)
      .filter(id => incomingCount[id] === 0);
    
    // Topological sort to determine levels
    let currentLevel = 0;
    let currentSources = [...sources];
    
    while (currentSources.length > 0) {
      const nextSources: string[] = [];
      
      currentSources.forEach(nodeId => {
        nodeMap[nodeId] = { x: 0, y: 0, level: currentLevel };
        
        graph[nodeId].forEach(childId => {
          incomingCount[childId]--;
          if (incomingCount[childId] === 0) {
            nextSources.push(childId);
          }
        });
      });
      
      currentSources = nextSources;
      currentLevel++;
    }
    
    // Handle nodes not reached during topological sort (cycles)
    nodes.forEach(node => {
      if (!nodeMap[node.id]) {
        nodeMap[node.id] = { x: 0, y: 0, level: 0 };
      }
    });
    
    // Calculate x positions based on level
    const levelCounts: Record<number, number> = {};
    
    // Count nodes at each level
    Object.values(nodeMap).forEach(node => {
      levelCounts[node.level] = (levelCounts[node.level] || 0) + 1;
    });
    
    // Calculate y positions by assigning sequential positions at each level
    const levelPositions: Record<number, number> = {};
    
    nodes.forEach(node => {
      const level = nodeMap[node.id].level;
      const position = levelPositions[level] || 0;
      
      nodeMap[node.id].x = level * 250 + 50;
      nodeMap[node.id].y = position * 100 + 50;
      
      levelPositions[level] = position + 1;
    });
    
    return nodeMap;
  };
  
  return (
    <div className="w-full h-full">
      <div className="text-sm mb-2 text-muted-foreground">
        This network diagram shows task dependencies and relationships, highlighting the flow between activities and critical links.
      </div>
      <div className="bg-white rounded-md w-full h-[calc(100%-30px)]" ref={containerRef}></div>
    </div>
  );
}