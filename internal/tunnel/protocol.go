package tunnel

import "github.com/vmihailenco/msgpack/v5"

func EncodeFrameRequest(req *FrameRequest) ([]byte, error) {
	return msgpack.Marshal(req)
}

func DecodeFrameRequest(data []byte) (*FrameRequest, error) {
	var req FrameRequest
	if err := msgpack.Unmarshal(data, &req); err != nil {
		return nil, err
	}
	return &req, nil
}

func EncodeFrameResponse(resp *FrameResponse) ([]byte, error) {
	return msgpack.Marshal(resp)
}

func DecodeFrameResponse(data []byte) (*FrameResponse, error) {
	var resp FrameResponse
	if err := msgpack.Unmarshal(data, &resp); err != nil {
		return nil, err
	}
	return &resp, nil
}
