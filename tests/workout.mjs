import assert from 'node:assert/strict'
import { workout } from '../src/utils/workout.ts'
const start='2026-01-01T01:00:00Z',end='2026-01-01T01:30:00Z'
const gpx='<gpx xmlns:t="urn:test"><trk><trkseg><trkpt><time>'+start+'</time><extensions><t:hr>100</t:hr></extensions></trkpt><trkpt><time>'+end+'</time><extensions><t:hr>120</t:hr></extensions></trkpt></trkseg></trk></gpx>'
assert.equal(workout(gpx).minutes,30)
assert.equal(workout(gpx).bpm,110)
const tcx='<TrainingCenterDatabase><Trackpoint><Time>'+start+'</Time><HeartRateBpm><Value>115</Value></HeartRateBpm></Trackpoint><Trackpoint><Time>'+end+'</Time></Trackpoint></TrainingCenterDatabase>'
assert.equal(workout(tcx).bpm,115)
assert.throws(()=>workout('<gpx/>'))
assert.throws(()=>workout('<!DOCTYPE gpx>'+gpx))
