(() => {
  function viewOf(bytes) {
    return new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  }

  function readBoxes(bytes, start, end) {
    const view = viewOf(bytes);
    const boxes = [];
    let offset = start;
    while (offset + 8 <= end) {
      let size = view.getUint32(offset);
      const type = String.fromCharCode(bytes[offset + 4], bytes[offset + 5], bytes[offset + 6], bytes[offset + 7]);
      let header = 8;
      if (size === 1) {
        if (offset + 16 > end) break;
        size = Number(view.getBigUint64(offset + 8));
        header = 16;
      } else if (size === 0) {
        size = end - offset;
      }
      if (size < header || offset + size > end) break;
      boxes.push({ type, offset, size, header, payload: offset + header, end: offset + size });
      offset += size;
    }
    return boxes;
  }

  function childBoxes(bytes, box) {
    return readBoxes(bytes, box.payload, box.end);
  }

  function findBox(boxes, type) {
    return boxes.find((box) => box.type === type) || null;
  }

  function sliceBox(bytes, box) {
    return bytes.slice(box.offset, box.end);
  }

  function concatBytes(parts) {
    const total = parts.reduce((sum, part) => sum + part.length, 0);
    const out = new Uint8Array(total);
    let offset = 0;
    parts.forEach((part) => {
      out.set(part, offset);
      offset += part.length;
    });
    return out;
  }

  function makeBox(type, payload) {
    const out = new Uint8Array(8 + payload.length);
    const view = viewOf(out);
    view.setUint32(0, out.length);
    out[4] = type.charCodeAt(0);
    out[5] = type.charCodeAt(1);
    out[6] = type.charCodeAt(2);
    out[7] = type.charCodeAt(3);
    out.set(payload, 8);
    return out;
  }

  function makeFullBox(type, payload) {
    const body = new Uint8Array(4 + payload.length);
    body.set(payload, 4);
    return makeBox(type, body);
  }

  function u32(value) {
    const out = new Uint8Array(4);
    viewOf(out).setUint32(0, value >>> 0);
    return out;
  }

  function hasMoof(bytes) {
    return readBoxes(bytes, 0, bytes.length).some((box) => box.type === "moof");
  }

  function readTrackId(bytes, tkhd) {
    const view = viewOf(bytes);
    const version = bytes[tkhd.payload];
    return version === 1 ? view.getUint32(tkhd.payload + 20) : view.getUint32(tkhd.payload + 12);
  }

  function readTimescale(bytes, mdhd) {
    const view = viewOf(bytes);
    const version = bytes[mdhd.payload];
    return (version === 1 ? view.getUint32(mdhd.payload + 20) : view.getUint32(mdhd.payload + 12)) || 1000;
  }

  function writeDuration(bytes, box, duration, kind) {
    const copy = sliceBox(bytes, box);
    const view = viewOf(copy);
    const version = copy[box.header];
    if (kind === "tkhd") {
      if (version === 1) view.setBigUint64(box.header + 28, BigInt(duration));
      else view.setUint32(box.header + 20, duration >>> 0);
    } else if (version === 1) {
      view.setBigUint64(box.header + 24, BigInt(duration));
    } else {
      view.setUint32(box.header + 16, duration >>> 0);
    }
    return copy;
  }

  function parseTrex(bytes, moovBoxes) {
    const mvex = findBox(moovBoxes, "mvex");
    const defaults = {};
    if (!mvex) return defaults;
    childBoxes(bytes, mvex)
      .filter((box) => box.type === "trex")
      .forEach((box) => {
        const view = viewOf(bytes);
        const trackId = view.getUint32(box.payload + 4);
        defaults[trackId] = {
          duration: view.getUint32(box.payload + 12),
          size: view.getUint32(box.payload + 16),
          flags: view.getUint32(box.payload + 20),
        };
      });
    return defaults;
  }

  function parseTracks(bytes, moov) {
    return childBoxes(bytes, moov)
      .filter((box) => box.type === "trak")
      .map((trak) => {
        const trakBoxes = childBoxes(bytes, trak);
        const tkhd = findBox(trakBoxes, "tkhd");
        const mdia = findBox(trakBoxes, "mdia");
        const mdiaBoxes = childBoxes(bytes, mdia);
        const mdhd = findBox(mdiaBoxes, "mdhd");
        const hdlr = findBox(mdiaBoxes, "hdlr");
        const minf = findBox(mdiaBoxes, "minf");
        const minfBoxes = childBoxes(bytes, minf);
        const stbl = findBox(minfBoxes, "stbl");
        const stsd = findBox(childBoxes(bytes, stbl), "stsd");
        const handler = String.fromCharCode(
          bytes[hdlr.payload + 8],
          bytes[hdlr.payload + 9],
          bytes[hdlr.payload + 10],
          bytes[hdlr.payload + 11]
        );
        return {
          id: readTrackId(bytes, tkhd),
          handler,
          timescale: readTimescale(bytes, mdhd),
          tkhd,
          mdhd,
          hdlr,
          mediaHeader: findBox(minfBoxes, handler === "soun" ? "smhd" : "vmhd"),
          dinf: findBox(minfBoxes, "dinf"),
          stsd,
          samples: [],
        };
      });
  }

  function parseTfhd(bytes, box, trex) {
    const view = viewOf(bytes);
    const flags = view.getUint32(box.payload) & 0xffffff;
    let offset = box.payload + 4;
    const trackId = view.getUint32(offset);
    offset += 4;
    const parsed = {
      trackId,
      flags,
      baseDataOffset: null,
      defaultDuration: (trex[trackId] && trex[trackId].duration) || 0,
      defaultSize: (trex[trackId] && trex[trackId].size) || 0,
      defaultFlags: (trex[trackId] && trex[trackId].flags) || 0,
    };
    if (flags & 0x000001) {
      parsed.baseDataOffset = Number(view.getBigUint64(offset));
      offset += 8;
    }
    if (flags & 0x000002) offset += 4;
    if (flags & 0x000008) {
      parsed.defaultDuration = view.getUint32(offset);
      offset += 4;
    }
    if (flags & 0x000010) {
      parsed.defaultSize = view.getUint32(offset);
      offset += 4;
    }
    if (flags & 0x000020) parsed.defaultFlags = view.getUint32(offset);
    return parsed;
  }

  function parseTrun(bytes, box, tfhd, moofOffset) {
    const view = viewOf(bytes);
    const flags = view.getUint32(box.payload) & 0xffffff;
    let offset = box.payload + 4;
    const count = view.getUint32(offset);
    offset += 4;
    let dataOffset = 0;
    const hasDataOffset = !!(flags & 0x000001);
    if (hasDataOffset) {
      dataOffset = view.getInt32(offset);
      offset += 4;
    }
    let firstFlags = null;
    if (flags & 0x000004) {
      firstFlags = view.getUint32(offset);
      offset += 4;
    }
    const base = tfhd.flags & 0x020000 ? moofOffset : tfhd.baseDataOffset != null ? tfhd.baseDataOffset : moofOffset;
    let cursor = hasDataOffset ? base + dataOffset : tfhd.dataCursor != null ? tfhd.dataCursor : base;
    const samples = [];
    for (let i = 0; i < count; i += 1) {
      const duration = flags & 0x000100 ? view.getUint32(offset) : tfhd.defaultDuration;
      if (flags & 0x000100) offset += 4;
      const size = flags & 0x000200 ? view.getUint32(offset) : tfhd.defaultSize;
      if (flags & 0x000200) offset += 4;
      let sampleFlags = tfhd.defaultFlags;
      if (flags & 0x000400) {
        sampleFlags = view.getUint32(offset);
        offset += 4;
      } else if (i === 0 && firstFlags != null) {
        sampleFlags = firstFlags;
      }
      let cts = 0;
      if (flags & 0x000800) {
        cts = view.getInt32(offset);
        offset += 4;
      }
      if (!size || cursor + size > bytes.length) throw new Error("Bad sample");
      samples.push({
        duration: duration || 1,
        size,
        cts,
        sync: ((sampleFlags >>> 16) & 1) === 0,
        data: bytes.slice(cursor, cursor + size),
      });
      cursor += size;
    }
    tfhd.dataCursor = cursor;
    return samples;
  }

  function collectSamples(bytes, tracks, trex) {
    const trackMap = {};
    tracks.forEach((track) => {
      trackMap[track.id] = track;
    });
    readBoxes(bytes, 0, bytes.length)
      .filter((box) => box.type === "moof")
      .forEach((moof) => {
        childBoxes(bytes, moof)
          .filter((box) => box.type === "traf")
          .forEach((traf) => {
            const trafBoxes = childBoxes(bytes, traf);
            const tfhdBox = findBox(trafBoxes, "tfhd");
            const trunBoxes = trafBoxes.filter((box) => box.type === "trun");
            if (!tfhdBox || !trunBoxes.length) return;
            const tfhd = parseTfhd(bytes, tfhdBox, trex);
            const track = trackMap[tfhd.trackId];
            if (!track) return;
            trunBoxes.forEach((trun) => {
              track.samples.push(...parseTrun(bytes, trun, tfhd, moof.offset));
            });
          });
      });
  }

  function makeStts(samples) {
    const entries = [];
    samples.forEach((sample) => {
      const last = entries[entries.length - 1];
      if (last && last.delta === sample.duration) last.count += 1;
      else entries.push({ count: 1, delta: sample.duration });
    });
    const payload = new Uint8Array(4 + entries.length * 8);
    const view = viewOf(payload);
    view.setUint32(0, entries.length);
    entries.forEach((entry, index) => {
      view.setUint32(4 + index * 8, entry.count);
      view.setUint32(8 + index * 8, entry.delta);
    });
    return makeFullBox("stts", payload);
  }

  function makeCtts(samples) {
    if (!samples.some((sample) => sample.cts)) return null;
    const payload = new Uint8Array(4 + samples.length * 8);
    const view = viewOf(payload);
    view.setUint32(0, samples.length);
    samples.forEach((sample, index) => {
      view.setUint32(4 + index * 8, 1);
      view.setInt32(8 + index * 8, sample.cts);
    });
    const box = makeFullBox("ctts", payload);
    if (samples.some((sample) => sample.cts < 0)) box[8] = 1;
    return box;
  }

  function makeStss(samples) {
    const syncs = [];
    samples.forEach((sample, index) => {
      if (sample.sync) syncs.push(index + 1);
    });
    if (!syncs.length || syncs.length === samples.length) return null;
    const payload = new Uint8Array(4 + syncs.length * 4);
    const view = viewOf(payload);
    view.setUint32(0, syncs.length);
    syncs.forEach((value, index) => view.setUint32(4 + index * 4, value));
    return makeFullBox("stss", payload);
  }

  function makeStsc(sampleCount) {
    const payload = new Uint8Array(16);
    const view = viewOf(payload);
    view.setUint32(0, 1);
    view.setUint32(4, 1);
    view.setUint32(8, sampleCount);
    view.setUint32(12, 1);
    return makeFullBox("stsc", payload);
  }

  function makeStsz(samples) {
    const payload = new Uint8Array(8 + samples.length * 4);
    const view = viewOf(payload);
    view.setUint32(4, samples.length);
    samples.forEach((sample, index) => view.setUint32(8 + index * 4, sample.size));
    return makeFullBox("stsz", payload);
  }

  function makeStco(offset) {
    if (offset > 0xffffffff) {
      const payload = new Uint8Array(12);
      const view = viewOf(payload);
      view.setUint32(0, 1);
      view.setBigUint64(4, BigInt(offset));
      return makeFullBox("co64", payload);
    }
    const payload = new Uint8Array(8);
    const view = viewOf(payload);
    view.setUint32(0, 1);
    view.setUint32(4, offset >>> 0);
    return makeFullBox("stco", payload);
  }

  function standardFtyp() {
    const brands = ["isom", "iso2", "avc1", "mp41"];
    const payload = new Uint8Array(8 + brands.length * 4);
    const view = viewOf(payload);
    payload.set([105, 115, 111, 109], 0);
    view.setUint32(4, 512);
    brands.forEach((brand, index) => {
      payload.set(
        [brand.charCodeAt(0), brand.charCodeAt(1), brand.charCodeAt(2), brand.charCodeAt(3)],
        8 + index * 4
      );
    });
    return makeBox("ftyp", payload);
  }

  function buildTrack(bytes, track, movieTimescale, chunkOffset) {
    const mediaDuration = track.samples.reduce((sum, sample) => sum + sample.duration, 0);
    const movieDuration = Math.max(1, Math.round((mediaDuration * movieTimescale) / track.timescale));
    const stblParts = [
      sliceBox(bytes, track.stsd),
      makeStts(track.samples),
      makeCtts(track.samples),
      makeStss(track.samples),
      makeStsc(track.samples.length),
      makeStsz(track.samples),
      makeStco(chunkOffset),
    ].filter(Boolean);
    const minf = makeBox(
      "minf",
      concatBytes([sliceBox(bytes, track.mediaHeader), sliceBox(bytes, track.dinf), makeBox("stbl", concatBytes(stblParts))])
    );
    const mdia = makeBox(
      "mdia",
      concatBytes([writeDuration(bytes, track.mdhd, mediaDuration, "mdhd"), sliceBox(bytes, track.hdlr), minf])
    );
    return {
      movieDuration,
      box: makeBox("trak", concatBytes([writeDuration(bytes, track.tkhd, movieDuration, "tkhd"), mdia])),
      data: concatBytes(track.samples.map((sample) => sample.data)),
    };
  }

  function flatten(buffer) {
    const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
    if (!hasMoof(bytes)) return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
    const top = readBoxes(bytes, 0, bytes.length);
    const ftyp = findBox(top, "ftyp");
    const moov = findBox(top, "moov");
    if (!ftyp || !moov) throw new Error("Missing MP4 header");
    const moovBoxes = childBoxes(bytes, moov);
    const mvhd = findBox(moovBoxes, "mvhd");
    const tracks = parseTracks(bytes, moov).filter((track) => track.stsd && track.mediaHeader && track.dinf);
    collectSamples(bytes, tracks, parseTrex(bytes, moovBoxes));
    const ready = tracks.filter((track) => track.samples.length);
    if (!ready.length) throw new Error("No MP4 samples");
    const movieTimescale = readTimescale(bytes, mvhd);
    const built = ready.map((track) => buildTrack(bytes, track, movieTimescale, 0));
    const movieDuration = Math.max(...built.map((track) => track.movieDuration));
    const ftypBytes = standardFtyp();
    const moovForSize = makeBox(
      "moov",
      concatBytes([writeDuration(bytes, mvhd, movieDuration, "mvhd"), ...built.map((track) => track.box)])
    );
    let chunkOffset = ftypBytes.length + moovForSize.length + 8;
    const placed = ready.map((track) => {
      const next = buildTrack(bytes, track, movieTimescale, chunkOffset);
      chunkOffset += next.data.length;
      return next;
    });
    const moovBytes = makeBox(
      "moov",
      concatBytes([writeDuration(bytes, mvhd, movieDuration, "mvhd"), ...placed.map((track) => track.box)])
    );
    const mdat = makeBox("mdat", concatBytes(placed.map((track) => track.data)));
    return concatBytes([ftypBytes, moovBytes, mdat]).buffer;
  }

  window.MyoMp4 = {
    flatten,
    hasMoof: (buffer) => hasMoof(buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer)),
  };
})();
