import type { AIAnalysisResult, Character, Location, Scene, ImageShot } from '../store/useStoryStore';

export const exportToMarkdown = (storyData: AIAnalysisResult) => {
  let md = `# Story Plan: ${storyData.scenes[0]?.scene_title || 'Untitled'}\n\n`;

  md += `## Characters\n\n`;
  storyData.characters.forEach((char: Character) => {
    md += `### ${char.name}\n`;
    md += `- **Age/Gender:** ${char.age || 'N/A'} / ${char.gender || 'N/A'}\n`;
    md += `- **Role:** ${char.role}\n`;
    md += `- **Appearance:** ${char.appearance}\n`;
    md += `- **Clothing:** ${char.clothing}\n`;
    md += `- **Traits:** ${char.traits.join(', ')}\n\n`;
  });

  md += `## Locations\n\n`;
  storyData.locations.forEach((loc: Location) => {
    md += `### ${loc.name}\n`;
    md += `${loc.description}\n\n`;
  });

  md += `## Scene Breakdown\n\n`;
  storyData.scenes.forEach((scene: Scene) => {
    md += `### Scene ${scene.scene_number}: ${scene.scene_title}\n`;
    md += `- **Location:** ${scene.location}\n`;
    md += `- **Weather:** ${scene.weather}\n`;
    md += `- **Characters:** ${scene.characters_present.join(', ')}\n`;
    md += `- **Action:** ${scene.main_action}\n`;
    md += `- **Emotion:** ${scene.emotion}\n\n`;

    md += `#### Image Shots\n\n`;
    scene.recommended_shots.forEach((shot: ImageShot, i: number) => {
      md += `**Shot ${i + 1}: ${shot.title}**\n`;
      md += `*Prompt:* \`${shot.prompt}\`\n\n`;
    });
  });

  downloadFile(md, 'story-plan.md', 'text/markdown');
};

export const exportToJSON = (storyData: AIAnalysisResult) => {
  const json = JSON.stringify(storyData, null, 2);
  downloadFile(json, 'story-plan.json', 'application/json');
};

const downloadFile = (content: string, fileName: string, contentType: string) => {
  const a = document.createElement('a');
  const file = new Blob([content], { type: contentType });
  a.href = URL.createObjectURL(file);
  a.download = fileName;
  a.click();
};
