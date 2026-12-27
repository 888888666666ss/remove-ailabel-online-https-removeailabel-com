import { Section } from '@/components/Layout';

export function Recheck() {
  return <>
    <Section className="reading" id="recheck" title="Recheck the downloaded photo">
      <p>To remove GPS from a photo and keep other EXIF details, select one JPEG in the <a href="#tool">photo GPS tool</a>. Choose <strong>Remove photo GPS</strong> to clear supported location fields in your browser. Download <strong>photo-cleaned.jpg</strong> and keep the original for comparison.</p>
      <p>To practice first, choose <strong>Try this sample</strong> in the tool. The sample’s GPS tags are illustrative.</p>
    </Section>
    <Section className="reading" band id="compare-tags" title="Compare GPS and orientation in a local viewer">
      <p>Open the original and the downloaded copy separately in the same local metadata viewer. Show all tags for each file.</p>
      <div className="ss-scroll">
        <table>
          <thead><tr><th className="whitespace-nowrap" scope="col">EXIF tag</th><th scope="col">Original</th><th scope="col">Downloaded copy</th></tr></thead>
          <tbody>
            <tr><th scope="row">GPS latitude and longitude</th><td>Check whether the viewer shows coordinates.</td><td>Look for any remaining coordinates.</td></tr>
            <tr><th scope="row">Orientation</th><td>Note the tag value if present.</td><td>Check that the value matches the original.</td></tr>
          </tbody>
        </table>
      </div>
      <p>A missing display isn’t proof of removal. If the viewer hides GPS on the original too, check both files with another local viewer that reads EXIF GPS.</p>
    </Section>
    <Section className="reading" id="remaining-coordinates" title="What if the copy still shows coordinates?">
      <div className="ss-scroll">
        <table className="reference-table" aria-labelledby="remaining-coordinates-title">
          <tbody>
            <tr><th scope="row">Don’t share the copy.</th><td>Check the filename and folder to make sure you opened the latest download, not the original or an older copy.</td></tr>
            <tr><th scope="row">To remove location from a photo, check other metadata too, especially XMP location fields.</th><td>Recheck the file after editing any remaining coordinates.</td></tr>
          </tbody>
        </table>
      </div>
    </Section>
  </>;
}
